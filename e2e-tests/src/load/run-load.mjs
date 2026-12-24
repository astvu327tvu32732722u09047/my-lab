import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeSuiteReports } from '../utils/reporter.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, '../../reports/load');

const WEB_URL = (process.env.WEB_URL || 'http://localhost:5173').replace(/\/$/, '');
const API_URL = (process.env.API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');
const CONCURRENCY = Number(process.env.LOAD_CONCURRENCY || 20);
const TOTAL_REQUESTS = Number(process.env.LOAD_REQUESTS || 200);

function percentile(sorted, p) {
  if (!sorted.length) return 0;
  const idx = Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length));
  return sorted[idx];
}

async function runLoadTarget({ id, title, url, method = 'GET' }) {
  const latencies = [];
  let errors = 0;
  let completed = 0;
  const suiteStart = Date.now();

  // Quick reachability check first
  try {
    await fetch(url, { method });
  } catch {
    return {
      id,
      category: 'Load & Stress Test',
      title,
      status: 'skipped',
      durationMs: 0,
      note: `Target not running (${url})`,
    };
  }

  async function worker() {
    while (true) {
      const current = completed++;
      if (current >= TOTAL_REQUESTS) break;
      const t0 = Date.now();
      try {
        const res = await fetch(url, { method });
        if (res.status >= 500) errors++;
      } catch {
        errors++;
      }
      latencies.push(Date.now() - t0);
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
  const totalMs = Math.max(1, Date.now() - suiteStart);
  latencies.sort((a, b) => a - b);

  const avg = Math.round(latencies.reduce((a, b) => a + b, 0) / Math.max(1, latencies.length));
  const p95 = percentile(latencies, 95);
  const p99 = percentile(latencies, 99);
  const rps = ((TOTAL_REQUESTS / totalMs) * 1000).toFixed(1);
  const errorRate = ((errors / TOTAL_REQUESTS) * 100).toFixed(2);

  const passed = errors / TOTAL_REQUESTS <= 0.05;
  return {
    id,
    category: 'Load & Stress Test',
    title,
    status: passed ? 'passed' : 'failed',
    durationMs: totalMs,
    note: `Reqs=${TOTAL_REQUESTS}, Concurrency=${CONCURRENCY}, RPS=${rps}, Avg=${avg}ms, p95=${p95}ms, p99=${p99}ms, Errors=${errorRate}%`,
    error: passed ? undefined : `High error rate: ${errorRate}%`,
  };
}

async function main() {
  console.log(`[Load] Running load tests (concurrency=${CONCURRENCY}, requests=${TOTAL_REQUESTS}/target)...`);
  const targets = [
    { id: 'LOAD-WEB-01', title: `Web Landing Page (${WEB_URL}/)`, url: `${WEB_URL}/` },
    { id: 'LOAD-WEB-02', title: `Web Login Route (${WEB_URL}/login)`, url: `${WEB_URL}/login` },
    { id: 'LOAD-API-01', title: `API Users List (${API_URL}/api/users/)`, url: `${API_URL}/api/users/` },
    { id: 'LOAD-API-02', title: `API System Reports (${API_URL}/api/system-reports/)`, url: `${API_URL}/api/system-reports/` },
  ];

  const results = [];
  for (const t of targets) {
    results.push(await runLoadTarget(t));
  }

  const summary = writeSuiteReports({
    suiteName: 'AssetLab AI — Load & Concurrency Benchmark',
    outDir: OUT_DIR,
    results,
    meta: { concurrency: CONCURRENCY, requestsPerTarget: TOTAL_REQUESTS },
  });

  console.log(`[Load] Completed: ${summary.passed} passed, ${summary.failed} failed, ${summary.skipped} skipped. Reports saved to ${OUT_DIR}`);
  if (summary.failed > 0) process.exitCode = 1;
}

main().catch((err) => {
  console.error('[Load] Fatal error:', err);
  process.exit(1);
});
