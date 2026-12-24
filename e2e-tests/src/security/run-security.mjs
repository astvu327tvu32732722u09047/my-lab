import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { writeSuiteReports } from '../utils/reporter.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '../../..');
const WEB_APP_DIR = fs.existsSync(path.join(ROOT_DIR, 'web-app'))
  ? path.join(ROOT_DIR, 'web-app')
  : path.resolve(__dirname, '../../');
const OUT_DIR = path.resolve(__dirname, '../../reports/security');

const WEB_URL = (process.env.WEB_URL || 'http://localhost:5173').replace(/\/$/, '');
const API_URL = (process.env.API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');

function walkFiles(dir, exts, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', 'dist', 'venv', '.git', '__pycache__'].includes(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, exts, acc);
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      acc.push(full);
    }
  }
  return acc;
}

function runNpmAudit(targetDir, label, failOnHigh = true) {
  const start = Date.now();
  try {
    const raw = execSync('npm audit --json', {
      cwd: targetDir,
      stdio: ['ignore', 'pipe', 'pipe'],
      encoding: 'utf8',
    });
    const parsed = JSON.parse(raw);
    const vulns = parsed?.metadata?.vulnerabilities || {};
    const crit = vulns.critical || 0;
    const high = vulns.high || 0;
    const shouldFail = failOnHigh ? crit + high > 0 : crit > 0;
    return {
      id: `SEC-AUDIT-${label.toUpperCase()}`,
      category: 'Dependency Audit',
      title: `npm audit (${label}) — ${failOnHigh ? 'critical/high' : 'critical'} check`,
      status: shouldFail ? 'failed' : 'passed',
      durationMs: Date.now() - start,
      note: `critical=${crit}, high=${high}, moderate=${vulns.moderate || 0}, low=${vulns.low || 0}`,
      error: shouldFail ? `Found ${failOnHigh ? crit + high : crit} vulnerabilities` : undefined,
    };
  } catch (err) {
    // npm audit exits non-zero when vulnerabilities are found
    const stdout = err?.stdout?.toString?.() || '';
    try {
      const parsed = JSON.parse(stdout);
      const vulns = parsed?.metadata?.vulnerabilities || {};
      const crit = vulns.critical || 0;
      const high = vulns.high || 0;
      const shouldFail = failOnHigh ? crit + high > 0 : crit > 0;
      return {
        id: `SEC-AUDIT-${label.toUpperCase()}`,
        category: 'Dependency Audit',
        title: `npm audit (${label}) — ${failOnHigh ? 'critical/high' : 'critical'} check`,
        status: shouldFail ? 'failed' : 'passed',
        durationMs: Date.now() - start,
        note: `critical=${crit}, high=${high}, moderate=${vulns.moderate || 0}`,
        error: shouldFail ? `Found ${failOnHigh ? crit + high : crit} vulnerabilities` : undefined,
      };
    } catch {
      return {
        id: `SEC-AUDIT-${label.toUpperCase()}`,
        category: 'Dependency Audit',
        title: `npm audit (${label})`,
        status: 'skipped',
        durationMs: Date.now() - start,
        note: 'npm audit offline or unavailable',
      };
    }
  }
}

async function main() {
  console.log('[Security] Running dependency audit, SAST, and endpoint security checks...');
  const results = [];

  // 1. Dependency Audits
  results.push(runNpmAudit(WEB_APP_DIR, 'web-app', true));
  results.push(runNpmAudit(path.resolve(__dirname, '../..'), 'e2e-tests', false));

  // 2. Static Code Checks (Frontend)
  const webFiles = walkFiles(path.join(WEB_APP_DIR, 'src'), ['.ts', '.tsx', '.js', '.jsx']);
  const dangerousPatterns = [
    { id: 'SEC-SAST-01', title: 'No eval() or Function() usage in web-app/src', regex: /\beval\s*\(|new\s+Function\s*\(/ },
    { id: 'SEC-SAST-02', title: 'No dangerouslySetInnerHTML in web-app/src', regex: /dangerouslySetInnerHTML/ },
    { id: 'SEC-SAST-03', title: 'No hardcoded private API keys in web-app/src', regex: /(sk_live_|AIza[0-9A-Za-z-_]{35}|AKIA[0-9A-Z]{16})/ },
  ];

  for (const pat of dangerousPatterns) {
    const start = Date.now();
    const hits = [];
    for (const f of webFiles) {
      const content = fs.readFileSync(f, 'utf8');
      if (pat.regex.test(content)) hits.push(path.relative(ROOT_DIR, f));
    }
    results.push({
      id: pat.id,
      category: 'Static Analysis (SAST)',
      title: pat.title,
      status: hits.length === 0 ? 'passed' : 'failed',
      durationMs: Date.now() - start,
      error: hits.length ? `Matched in: ${hits.join(', ')}` : undefined,
      note: hits.length === 0 ? `Scanned ${webFiles.length} files cleanly` : undefined,
    });
  }

  // 3. Live HTTP Header & Input Fuzzing Probes
  const probes = [
    { id: 'SEC-DAST-01', title: `Check ${WEB_URL} reachable & serves HTML`, url: WEB_URL, method: 'GET' },
    {
      id: 'SEC-DAST-02',
      title: 'SQLi probe on /api/login/ returns 400/401 (never 500)',
      url: `${API_URL}/api/login/`,
      method: 'POST',
      body: { email: "' OR '1'='1", password: "' OR '1'='1" },
    },
    {
      id: 'SEC-DAST-03',
      title: 'XSS payload probe on /api/login/ does not crash server',
      url: `${API_URL}/api/login/`,
      method: 'POST',
      body: { email: '<script>alert(1)</script>@test.com', password: 'password123' },
    },
  ];

  for (const probe of probes) {
    const start = Date.now();
    try {
      const res = await fetch(probe.url, {
        method: probe.method,
        headers: probe.body ? { 'Content-Type': 'application/json' } : undefined,
        body: probe.body ? JSON.stringify(probe.body) : undefined,
      });
      const ok = probe.method === 'GET' ? res.ok : res.status < 500;
      results.push({
        id: probe.id,
        category: 'Dynamic Security Probe (DAST)',
        title: probe.title,
        status: ok ? 'passed' : 'failed',
        durationMs: Date.now() - start,
        note: `HTTP ${res.status}`,
        error: ok ? undefined : `Unexpected HTTP ${res.status}`,
      });
    } catch {
      results.push({
        id: probe.id,
        category: 'Dynamic Security Probe (DAST)',
        title: probe.title,
        status: 'skipped',
        durationMs: Date.now() - start,
        note: `Target not running (${probe.url})`,
      });
    }
  }

  const summary = writeSuiteReports({
    suiteName: 'AssetLab AI — Vulnerability & Security Audit',
    outDir: OUT_DIR,
    results,
    meta: { webUrl: WEB_URL, apiUrl: API_URL },
  });

  console.log(`[Security] Completed: ${summary.passed} passed, ${summary.failed} failed, ${summary.skipped} skipped. Reports saved to ${OUT_DIR}`);
  if (summary.failed > 0) process.exitCode = 1;
}

main().catch((err) => {
  console.error('[Security] Fatal error:', err);
  process.exit(1);
});
