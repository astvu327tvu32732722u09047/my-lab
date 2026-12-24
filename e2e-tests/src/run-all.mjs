import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

const suites = [
  { name: 'Selenium Web E2E (400 cases)', script: 'src/selenium/run-selenium.mjs' },
  { name: 'Appium Android E2E (400 cases)', script: 'src/appium/run-appium.mjs' },
  { name: 'Vulnerability & Security Scan', script: 'src/security/run-security.mjs' },
  { name: 'Load & Concurrency Benchmark', script: 'src/load/run-load.mjs' },
];

let hasFailure = false;
for (const suite of suites) {
  console.log(`\n=== Running ${suite.name} ===`);
  const res = spawnSync(process.execPath, [path.join(root, suite.script)], {
    stdio: 'inherit',
    env: process.env,
  });
  if (res.status !== 0) {
    hasFailure = true;
  }
}

process.exit(hasFailure ? 1 : 0);
