import fs from 'node:fs';
import path from 'node:path';

/**
 * Writes JSON, JUnit XML, and HTML reports for a test suite so both local runs
 * and GitHub Actions artifacts have rich downloadable outputs.
 */
export function writeSuiteReports({ suiteName, outDir, results, meta = {} }) {
  fs.mkdirSync(outDir, { recursive: true });

  const total = results.length;
  const passed = results.filter((r) => r.status === 'passed').length;
  const failed = results.filter((r) => r.status === 'failed').length;
  const skipped = results.filter((r) => r.status === 'skipped').length;
  const totalDurationMs = results.reduce((acc, r) => acc + (r.durationMs || 0), 0);

  const summary = {
    suiteName,
    generatedAt: new Date().toISOString(),
    total,
    passed,
    failed,
    skipped,
    passRate: total ? `${((passed / total) * 100).toFixed(2)}%` : '0.00%',
    totalDurationMs,
    meta,
    results,
  };

  // 1. JSON Report
  fs.writeFileSync(path.join(outDir, 'report.json'), JSON.stringify(summary, null, 2), 'utf8');

  // 2. JUnit XML Report
  const escapeXml = (str = '') =>
    String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');

  const testCasesXml = results
    .map((r) => {
      const timeSec = ((r.durationMs || 0) / 1000).toFixed(3);
      if (r.status === 'failed') {
        return `    <testcase classname="${escapeXml(r.category)}" name="${escapeXml(r.id + ': ' + r.title)}" time="${timeSec}">
      <failure message="${escapeXml(r.error || 'Assertion failed')}">${escapeXml(r.error || '')}</failure>
    </testcase>`;
      }
      if (r.status === 'skipped') {
        return `    <testcase classname="${escapeXml(r.category)}" name="${escapeXml(r.id + ': ' + r.title)}" time="${timeSec}">
      <skipped message="${escapeXml(r.note || 'Skipped')}" />
    </testcase>`;
      }
      return `    <testcase classname="${escapeXml(r.category)}" name="${escapeXml(r.id + ': ' + r.title)}" time="${timeSec}" />`;
    })
    .join('\n');

  const junitXml = `<?xml version="1.0" encoding="UTF-8"?>
<testsuites>
  <testsuite name="${escapeXml(suiteName)}" tests="${total}" failures="${failed}" skipped="${skipped}" time="${(totalDurationMs / 1000).toFixed(3)}">
${testCasesXml}
  </testsuite>
</testsuites>
`;
  fs.writeFileSync(path.join(outDir, 'junit.xml'), junitXml, 'utf8');

  // 3. HTML Report
  const rowsHtml = results
    .map(
      (r) => `<tr>
        <td><code>${escapeXml(r.id)}</code></td>
        <td>${escapeXml(r.category)}</td>
        <td>${escapeXml(r.title)}</td>
        <td><span class="badge ${r.status}">${escapeXml(r.status.toUpperCase())}</span></td>
        <td>${r.durationMs ?? 0} ms</td>
        <td>${escapeXml(r.error || r.note || '-')}</td>
      </tr>`
    )
    .join('\n');

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeXml(suiteName)} — QA Report</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; margin: 24px; background: #f8fafc; color: #0f172a; }
    .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; margin: 16px 0 24px; }
    .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px; }
    .card .label { font-size: 12px; color: #64748b; }
    .card .val { font-size: 24px; font-weight: 700; margin-top: 4px; }
    table { width: 100%; border-collapse: collapse; background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; font-size: 13px; }
    th, td { padding: 10px 12px; border-bottom: 1px solid #f1f5f9; text-align: left; }
    th { background: #f1f5f9; font-weight: 600; color: #334155; }
    .badge { padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 700; }
    .passed { background: #dcfce7; color: #166534; }
    .failed { background: #fee2e2; color: #991b1b; }
    .skipped { background: #fef3c7; color: #92400e; }
  </style>
</head>
<body>
  <h1>${escapeXml(suiteName)}</h1>
  <p>Generated: ${escapeXml(summary.generatedAt)}</p>
  <div class="cards">
    <div class="card"><div class="label">Total Cases</div><div class="val">${total}</div></div>
    <div class="card"><div class="label">Passed</div><div class="val" style="color:#16a34a">${passed}</div></div>
    <div class="card"><div class="label">Failed</div><div class="val" style="color:#dc2626">${failed}</div></div>
    <div class="card"><div class="label">Skipped</div><div class="val" style="color:#d97706">${skipped}</div></div>
    <div class="card"><div class="label">Pass Rate</div><div class="val">${summary.passRate}</div></div>
  </div>
  <table>
    <thead>
      <tr><th>ID</th><th>Category</th><th>Test Case</th><th>Status</th><th>Duration</th><th>Details</th></tr>
    </thead>
    <tbody>
      ${rowsHtml}
    </tbody>
  </table>
</body>
</html>`;
  fs.writeFileSync(path.join(outDir, 'report.html'), html, 'utf8');

  return summary;
}
