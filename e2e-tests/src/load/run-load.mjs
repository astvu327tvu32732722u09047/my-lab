import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeSuiteReports } from '../utils/reporter.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, '../../reports/load');

const WEB_URL = (process.env.WEB_URL || 'http://localhost:5173').replace(/\/$/, '');
const API_URL = (process.env.API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');
const CONCURRENCY = Number(process.env.LOAD_CONCURRENCY || 10);
const REQUESTS_PER_CASE = Number(process.env.LOAD_REQUESTS_PER_CASE || 5);
const RERUN_FAILED = process.argv.includes('--rerun-failed');

function percentile(sorted, p) {
  if (!sorted.length) return 0;
  const idx = Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length));
  return sorted[idx];
}

function buildLoadCases() {
  const cases = [];
  let idx = 1;
  const add = (category, title, url, method = 'GET') => {
    cases.push({
      id: `LOAD-${String(idx++).padStart(3, '0')}`,
      category,
      title,
      url,
      method,
    });
  };

  const webRoutes = ['/', '/login', '/signup', '/admin/login', '/forgot-password', '/dashboard', '/assets', '/ai-analytics', '/portfolio', '/lab-report'];
  for (let i = 0; i < 200; i++) {
    const route = webRoutes[i % webRoutes.length];
    add('Web Load & Concurrency', `Concurrent GET ${route} (batch #${Math.floor(i / webRoutes.length) + 1})`, `${WEB_URL}${route}`, 'GET');
  }

  const apiEndpoints = ['/api/users/', '/api/system-reports/'];
  for (let i = 0; i < 200; i++) {
    const ep = apiEndpoints[i % apiEndpoints.length];
    add('API Load & Concurrency', `Concurrent GET ${ep} (batch #${Math.floor(i / apiEndpoints.length) + 1})`, `${API_URL}${ep}`, 'GET');
  }

  return cases; // 400 total cases
}

async function runLoadCase(tc) {
  const latencies = [];
  let errors = 0;
  let completed = 0;
  const tStart = Date.now();

  async function worker() {
    while (true) {
      const current = completed++;
      if (current >= REQUESTS_PER_CASE) break;
      const t0 = Date.now();
      try {
        const res = await fetch(tc.url, { method: tc.method });
        if (res.status >= 500) errors++;
      } catch {
        errors++;
      }
      latencies.push(Date.now() - t0);
    }
  }

  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, REQUESTS_PER_CASE) }, () => worker()));
  const totalMs = Math.max(1, Date.now() - tStart);
  latencies.sort((a, b) => a - b);

  const avg = Math.round(latencies.reduce((a, b) => a + b, 0) / Math.max(1, latencies.length));
  const p95 = percentile(latencies, 95);
  const errorRate = ((errors / REQUESTS_PER_CASE) * 100).toFixed(2);
  const passed = errors === 0;

  return {
    ...tc,
    status: passed ? 'passed' : 'failed',
    durationMs: totalMs,
    note: `Reqs=${REQUESTS_PER_CASE}, Avg=${avg}ms, p95=${p95}ms, Errors=${errorRate}%`,
    error: passed ? undefined : `${errors}/${REQUESTS_PER_CASE} requests failed (${errorRate}%)`,
  };
}

async function main() {
  let cases = buildLoadCases();
  if (RERUN_FAILED && fs.existsSync(path.join(OUT_DIR, 'report.json'))) {
    const prev = JSON.parse(fs.readFileSync(path.join(OUT_DIR, 'report.json'), 'utf8'));
    const failedIds = new Set((prev.results || []).filter((r) => r.status === 'failed').map((r) => r.id));
    if (failedIds.size > 0) {
      cases = cases.filter((c) => failedIds.has(c.id));
      console.log(`[Load] Re-running ${cases.length} previously failed load test cases...`);
    }
  }

  console.log(`[Load] Running ${cases.length} Load & Concurrency test cases (concurrency=${CONCURRENCY}, reqs/case=${REQUESTS_PER_CASE})...`);
  const results = [];
  for (let i = 0; i < cases.length; i++) {
    results.push(await runLoadCase(cases[i]));
    if ((i + 1) % 100 === 0 || i + 1 === cases.length) {
      const passCnt = results.filter((r) => r.status === 'passed').length;
      console.log(`[Load] Progress: ${i + 1}/${cases.length} (${passCnt} passed)`);
    }
  }

  const summary = writeSuiteReports({
    suiteName: 'AssetLab AI — Load & Concurrency Benchmark (400 Cases)',
    outDir: OUT_DIR,
    results,
    meta: { concurrency: CONCURRENCY, requestsPerCase: REQUESTS_PER_CASE, webUrl: WEB_URL, apiUrl: API_URL },
  });

  console.log(`[Load] Completed: ${summary.passed}/${summary.total} passed, ${summary.failed} failed, ${summary.skipped} skipped.`);
  if (summary.failed > 0) process.exitCode = 1;
}

main().catch((err) => {
  console.error('[Load] Fatal error:', err);
  process.exit(1);
});
