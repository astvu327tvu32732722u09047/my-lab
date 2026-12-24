import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Builder, By, until } from 'selenium-webdriver';
import chrome from 'selenium-webdriver/chrome.js';
import { buildSeleniumCases } from './cases.mjs';
import { writeSuiteReports } from '../utils/reporter.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEB_URL = (process.env.WEB_URL || 'http://localhost:5173').replace(/\/$/, '');
const HEADLESS = process.env.HEADLESS !== 'false';
const OUT_DIR = path.resolve(__dirname, '../../reports/selenium');
const RERUN_FAILED = process.argv.includes('--rerun-failed');

async function setAuthSession(driver, role) {
  const userObj = {
    userId: role === 'admin' ? 1 : 2,
    email: role === 'admin' ? 'admin@assetlab.io' : 'user@assetlab.io',
    fullName: role === 'admin' ? 'Admin E2E' : 'User E2E',
    age: 30,
    isAdmin: role === 'admin',
    role,
  };
  await driver.executeScript(
    `window.localStorage.setItem('assetlab_auth_user', arguments[0]);`,
    JSON.stringify(userObj)
  );
}

async function clearAuthSession(driver) {
  const url = await driver.getCurrentUrl();
  if (!url.startsWith('http')) {
    await driver.get(`${WEB_URL}/`);
  }
  await driver.executeScript(`try { window.localStorage.removeItem('assetlab_auth_user'); } catch (e) {}`);
}

async function waitBodyText(driver, text, timeout = 8000) {
  await driver.wait(async () => {
    const body = await driver.findElement(By.css('body')).getText();
    return body.includes(text);
  }, timeout, `Expected body text "${text}" not found`);
}

async function runCase(driver, tc) {
  const p = tc.params || {};
  if (p.viewport) {
    await driver.manage().window().setRect({ width: p.viewport.w, height: p.viewport.h, x: 0, y: 0 });
  }

  switch (tc.type) {
    case 'checkRoute': {
      await clearAuthSession(driver);
      await driver.get(`${WEB_URL}${p.path}`);
      if (p.expectedText) await waitBodyText(driver, p.expectedText);
      return;
    }

    case 'checkNoOverflow': {
      await clearAuthSession(driver);
      await driver.get(`${WEB_URL}${p.path}`);
      await waitBodyText(driver, 'AssetLab AI');
      const overflow = await driver.executeScript(
        'return document.documentElement.scrollWidth > window.innerWidth + 2;'
      );
      if (overflow) throw new Error(`Horizontal overflow detected at ${p.viewport.w}x${p.viewport.h}`);
      return;
    }

    case 'clickTextNavigate': {
      await clearAuthSession(driver);
      await driver.get(`${WEB_URL}${p.path}`);
      const btn = await driver.wait(
        until.elementLocated(By.xpath(`//button[contains(., "${p.buttonText}")]`)),
        8000
      );
      await btn.click();
      await driver.wait(until.urlContains(p.expectedPath), 8000);
      return;
    }

    case 'clickLinkNavigate': {
      await clearAuthSession(driver);
      await driver.get(`${WEB_URL}${p.path}`);
      const link = await driver.wait(
        until.elementLocated(By.xpath(`//a[contains(., "${p.linkText}")]`)),
        8000
      );
      await link.click();
      await driver.wait(async () => {
        const url = await driver.getCurrentUrl();
        return url.endsWith(p.expectedPath);
      }, 8000);
      return;
    }

    case 'loginFormValidation': {
      await clearAuthSession(driver);
      await driver.get(`${WEB_URL}${p.route}`);
      const emailInput = await driver.wait(until.elementLocated(By.css('input[type="email"]')), 8000);
      const pwInput = await driver.findElement(By.css('input[type="password"]'));
      await emailInput.clear();
      await emailInput.sendKeys(p.email);
      await pwInput.clear();
      await pwInput.sendKeys(p.password);
      // Disable native HTML5 validation so React's custom validator runs deterministically
      await driver.executeScript(`document.querySelector('form').noValidate = true;`);
      await driver.findElement(By.css('button[type="submit"]')).click();
      await waitBodyText(driver, p.expectedError);
      return;
    }

    case 'signupFormValidation': {
      await clearAuthSession(driver);
      await driver.get(`${WEB_URL}/signup`);
      const inputs = await driver.wait(until.elementsLocated(By.css('form input')), 8000);
      await inputs[0].clear();
      if (p.fullName) await inputs[0].sendKeys(p.fullName);
      await inputs[1].clear();
      if (p.email) await inputs[1].sendKeys(p.email);
      await inputs[2].clear();
      if (p.age) await inputs[2].sendKeys(p.age);
      await inputs[3].clear();
      if (p.password) await inputs[3].sendKeys(p.password);
      await driver.executeScript(`document.querySelector('form').noValidate = true;`);
      await driver.findElement(By.css('button[type="submit"]')).click();
      await waitBodyText(driver, p.expectedError);
      return;
    }

    case 'forgotPasswordValidation': {
      await clearAuthSession(driver);
      await driver.get(`${WEB_URL}/forgot-password`);
      const emailInput = await driver.wait(until.elementLocated(By.css('input[type="email"]')), 8000);
      await emailInput.clear();
      await emailInput.sendKeys(p.email);
      await driver.executeScript(`document.querySelector('form').noValidate = true;`);
      await driver.findElement(By.css('button[type="submit"]')).click();
      await waitBodyText(driver, p.expectedError);
      return;
    }

    case 'checkProtectedRedirect': {
      await clearAuthSession(driver);
      await driver.get(`${WEB_URL}${p.path}`);
      await driver.wait(until.urlContains(p.expectedPath), 8000);
      return;
    }

    case 'checkRoleRedirect': {
      await driver.get(`${WEB_URL}/`);
      await setAuthSession(driver, p.role);
      await driver.get(`${WEB_URL}${p.path}`);
      await driver.wait(until.urlContains(p.expectedPath), 8000);
      return;
    }

    case 'checkAuthRoute': {
      await driver.get(`${WEB_URL}/`);
      await setAuthSession(driver, p.role);
      await driver.get(`${WEB_URL}${p.path}`);
      if (p.expectedText) {
        await waitBodyText(driver, p.expectedText);
      } else {
        await driver.wait(until.elementLocated(By.css('main')), 8000);
      }
      return;
    }

    case 'assetsSearch': {
      await driver.get(`${WEB_URL}/`);
      await setAuthSession(driver, 'user');
      await driver.get(`${WEB_URL}/assets`);
      const searchBox = await driver.wait(
        until.elementLocated(By.css('input[placeholder*="Search by asset"]')),
        8000
      );
      await searchBox.clear();
      await searchBox.sendKeys(p.query);
      await driver.sleep(320);
      const body = await driver.findElement(By.css('body')).getText();
      if (p.query === 'NonExistentXYZ') {
        if (!body.includes('No matching assets')) throw new Error('Expected empty state');
      } else if (!body.includes(p.query)) {
        throw new Error(`Expected filtered result containing "${p.query}"`);
      }
      return;
    }

    case 'assetsFilter': {
      await driver.get(`${WEB_URL}/`);
      await setAuthSession(driver, 'user');
      await driver.get(`${WEB_URL}/assets`);
      const classSelect = await driver.wait(
        until.elementLocated(By.css('select[aria-label="Filter by asset class"]')),
        8000
      );
      await classSelect.sendKeys(p.assetClass);
      const riskSelect = await driver.findElement(By.css('select[aria-label="Filter by risk level"]'));
      await riskSelect.sendKeys(p.riskLevel);
      await driver.wait(until.elementLocated(By.css('main')), 5000);
      return;
    }

    case 'addAssetFlow': {
      await driver.get(`${WEB_URL}/`);
      await setAuthSession(driver, 'user');
      await driver.get(`${WEB_URL}/assets/new`);
      const inputs = await driver.wait(until.elementsLocated(By.css('form input')), 8000);
      await inputs[0].sendKeys(p.name);
      await driver.findElement(By.css('form select')).sendKeys(p.category);
      await inputs[1].sendKeys(p.value);
      await inputs[2].sendKeys(p.location);
      await driver.findElement(By.css('button[type="submit"]')).click();
      await driver.wait(until.urlContains('/assets'), 8000);
      await waitBodyText(driver, p.name);
      return;
    }

    case 'portfolioTab': {
      await driver.get(`${WEB_URL}/`);
      await setAuthSession(driver, 'user');
      await driver.get(`${WEB_URL}/portfolio`);
      const btn = await driver.wait(
        until.elementLocated(By.xpath(`//button[contains(., "${p.button}")]`)),
        8000
      );
      await btn.click();
      await waitBodyText(driver, p.expected);
      return;
    }

    case 'aiAssignFlow': {
      await driver.get(`${WEB_URL}/`);
      await setAuthSession(driver, 'user');
      await driver.get(`${WEB_URL}/ai-assign`);
      const selects = await driver.wait(until.elementsLocated(By.css('form select')), 8000);
      await selects[0].sendKeys('High-Performance Microscope');
      await selects[1].sendKeys(p.assignmentType);
      await driver.findElement(By.css('form textarea')).sendKeys(p.notes);
      await driver.findElement(By.css('button[type="submit"]')).click();
      await waitBodyText(driver, p.notes);
      return;
    }

    case 'adminAddUserValidation': {
      await driver.get(`${WEB_URL}/`);
      await setAuthSession(driver, 'admin');
      await driver.get(`${WEB_URL}/admin/users/new`);
      const inputs = await driver.wait(until.elementsLocated(By.css('form input')), 8000);
      await inputs[0].sendKeys(p.fullName);
      await inputs[1].sendKeys(p.email);
      await inputs[2].sendKeys(p.password);
      await inputs[3].sendKeys(p.age);
      await driver.executeScript(`document.querySelector('form').noValidate = true;`);
      await driver.findElement(By.css('button[type="submit"]')).click();
      await waitBodyText(driver, p.expectedError);
      return;
    }

    default:
      throw new Error(`Unknown test case type: ${tc.type}`);
  }
}

async function main() {
  let cases = buildSeleniumCases();
  if (RERUN_FAILED && fs.existsSync(path.join(OUT_DIR, 'report.json'))) {
    const prev = JSON.parse(fs.readFileSync(path.join(OUT_DIR, 'report.json'), 'utf8'));
    const failedIds = new Set((prev.results || []).filter((r) => r.status === 'failed').map((r) => r.id));
    if (failedIds.size > 0) {
      cases = cases.filter((c) => failedIds.has(c.id));
      console.log(`[Selenium] Re-running ${cases.length} previously failed test cases...`);
    }
  }
  console.log(`[Selenium] Starting ${cases.length} Web E2E test cases against ${WEB_URL} (headless=${HEADLESS})`);

  const options = new chrome.Options();
  if (HEADLESS) {
    options.addArguments('--headless=new');
  }
  options.addArguments(
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--disable-gpu',
    '--window-size=1440,900'
  );

  const driver = await new Builder().forBrowser('chrome').setChromeOptions(options).build();
  const results = [];

  try {
    for (let i = 0; i < cases.length; i++) {
      const tc = cases[i];
      const start = Date.now();
      try {
        await runCase(driver, tc);
        results.push({ ...tc, status: 'passed', durationMs: Date.now() - start });
      } catch (err) {
        results.push({
          ...tc,
          status: 'failed',
          durationMs: Date.now() - start,
          error: err instanceof Error ? err.message : String(err),
        });
      }
      if ((i + 1) % 50 === 0 || i + 1 === cases.length) {
        const passCnt = results.filter((r) => r.status === 'passed').length;
        console.log(`[Selenium] Progress: ${i + 1}/${cases.length} (${passCnt} passed)`);
      }
    }
  } finally {
    await driver.quit();
  }

  const summary = writeSuiteReports({
    suiteName: 'AssetLab AI — Selenium Web E2E (400 Cases)',
    outDir: OUT_DIR,
    results,
    meta: { webUrl: WEB_URL, headless: HEADLESS },
  });

  console.log(`[Selenium] Completed: ${summary.passed}/${summary.total} passed (${summary.passRate}). Reports saved to ${OUT_DIR}`);
  if (summary.failed > 0) process.exitCode = 1;
}

main().catch((err) => {
  console.error('[Selenium] Fatal error:', err);
  process.exit(1);
});
