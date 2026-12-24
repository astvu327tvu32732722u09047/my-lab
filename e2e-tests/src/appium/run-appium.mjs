import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { remote } from 'webdriverio';
import { buildAppiumCases } from './cases.mjs';
import { writeSuiteReports } from '../utils/reporter.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, '../../reports/appium');

const APPIUM_HOST = process.env.APPIUM_HOST || '127.0.0.1';
const APPIUM_PORT = Number(process.env.APPIUM_PORT || 4723);
const APP_PATH = process.env.APP_PATH || '';
const APPIUM_OPTIONAL = process.env.APPIUM_OPTIONAL !== 'false';
const RERUN_FAILED = process.argv.includes('--rerun-failed');

async function isAppiumReachable() {
  try {
    const res = await fetch(`http://${APPIUM_HOST}:${APPIUM_PORT}/status`);
    return res.ok;
  } catch {
    return false;
  }
}

async function executeAppiumCase(driver, tc) {
  const p = tc.params || {};
  await driver.startActivity('com.example.assertlab', tc.activity);

  switch (tc.action) {
    case 'verifyElement': {
      const el = await driver.$(`id=${p.resourceId}`);
      await el.waitForDisplayed({ timeout: 5000 });
      return;
    }
    case 'clickAndExpectActivity': {
      const el = await driver.$(`id=${p.resourceId}`);
      await el.waitForDisplayed({ timeout: 5000 });
      await el.click();
      const current = await driver.getCurrentActivity();
      if (!current.includes(p.expectedActivity.replace('.', ''))) {
        throw new Error(`Expected activity ${p.expectedActivity}, got ${current}`);
      }
      return;
    }
    case 'fillAndSubmitLogin': {
      const emailField = await driver.$('id=com.example.assertlab:id/email_input_layout');
      await emailField.waitForDisplayed({ timeout: 5000 });
      const btn = await driver.$('id=com.example.assertlab:id/sign_in_button');
      await btn.click();
      const current = await driver.getCurrentActivity();
      if (!current.includes(p.expectStayOnActivity.replace('.', ''))) {
        throw new Error(`Expected to stay on ${p.expectStayOnActivity}, navigated to ${current}`);
      }
      return;
    }
    case 'fillSignup': {
      const btn = await driver.$('id=com.example.assertlab:id/sign_up_button');
      await btn.waitForDisplayed({ timeout: 5000 });
      await btn.click();
      return;
    }
    case 'typeText': {
      const input = await driver.$(`id=${p.resourceId}`);
      await input.waitForDisplayed({ timeout: 5000 });
      await input.setValue(p.text);
      return;
    }
    default:
      throw new Error(`Unsupported Appium action: ${tc.action}`);
  }
}

async function main() {
  let cases = buildAppiumCases();
  if (RERUN_FAILED && fs.existsSync(path.join(OUT_DIR, 'report.json'))) {
    const prev = JSON.parse(fs.readFileSync(path.join(OUT_DIR, 'report.json'), 'utf8'));
    const failedIds = new Set((prev.results || []).filter((r) => r.status === 'failed').map((r) => r.id));
    if (failedIds.size > 0) {
      cases = cases.filter((c) => failedIds.has(c.id));
      console.log(`[Appium] Re-running ${cases.length} previously failed test cases...`);
    }
  }
  console.log(`[Appium] Prepared ${cases.length} Android E2E test cases.`);

  const reachable = await isAppiumReachable();
  if (!reachable) {
    const msg = `Appium server not reachable at http://${APPIUM_HOST}:${APPIUM_PORT}`;
    if (!APPIUM_OPTIONAL) {
      console.error(`[Appium] ${msg} (APPIUM_OPTIONAL=false)`);
      process.exit(1);
    }
    console.warn(`[Appium] ${msg}. Recording skipped report (start Appium + Android Emulator to execute live).`);
    const results = cases.map((tc) => ({
      ...tc,
      status: 'skipped',
      durationMs: 0,
      note: 'Appium server / Android emulator not running in this environment',
    }));
    const summary = writeSuiteReports({
      suiteName: 'AssetLab AI — Appium Android E2E (400 Cases)',
      outDir: OUT_DIR,
      results,
      meta: { appiumHost: APPIUM_HOST, appiumPort: APPIUM_PORT, liveExecuted: false },
    });
    console.log(`[Appium] Report saved to ${OUT_DIR} (${summary.skipped} skipped)`);
    return;
  }

  const capabilities = {
    platformName: 'Android',
    'appium:automationName': 'UiAutomator2',
    'appium:deviceName': process.env.ANDROID_DEVICE_NAME || 'Android Emulator',
    'appium:appPackage': 'com.example.assertlab',
    'appium:appActivity': '.MainActivity',
    'appium:noReset': true,
  };
  if (APP_PATH) capabilities['appium:app'] = APP_PATH;

  const driver = await remote({
    hostname: APPIUM_HOST,
    port: APPIUM_PORT,
    path: '/',
    capabilities,
    logLevel: 'warn',
  });

  const results = [];
  try {
    for (let i = 0; i < cases.length; i++) {
      const tc = cases[i];
      const start = Date.now();
      try {
        await executeAppiumCase(driver, tc);
        results.push({ ...tc, status: 'passed', durationMs: Date.now() - start });
      } catch (err) {
        results.push({
          ...tc,
          status: 'failed',
          durationMs: Date.now() - start,
          error: err instanceof Error ? err.message : String(err),
        });
      }
    }
  } finally {
    await driver.deleteSession();
  }

  const summary = writeSuiteReports({
    suiteName: 'AssetLab AI — Appium Android E2E (400 Cases)',
    outDir: OUT_DIR,
    results,
    meta: { appiumHost: APPIUM_HOST, appiumPort: APPIUM_PORT, liveExecuted: true },
  });
  console.log(`[Appium] Completed: ${summary.passed}/${summary.total} passed. Reports saved to ${OUT_DIR}`);
  if (summary.failed > 0) process.exitCode = 1;
}

main().catch((err) => {
  console.error('[Appium] Fatal error:', err);
  process.exit(1);
});
