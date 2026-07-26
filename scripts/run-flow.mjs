#!/usr/bin/env node
// Visual, step-by-step run of the flow in a real browser window.
//
//   npm run flow                    # headed, uses config/site.config.json target
//   npm run flow -- --url http://127.0.0.1:4310/ --keep-open 5000
//   npm run flow -- --headless
//
// Authorized testing only: sites you own or have written permission to test.
import path from 'node:path';
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';
import { loadSiteConfig, loadCookieStore, validateCookiesAgainstUrl } from '../src/config.mjs';
import { runSessionCookieFlow } from '../src/flow.mjs';

const args = process.argv.slice(2);
const opt = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const headed = !args.includes('--headless');
const keepOpenMs = Number(opt('keep-open') ?? 3000);

const siteConfig = loadSiteConfig();
if (opt('url')) siteConfig.targetUrl = opt('url');
const store = loadCookieStore();

console.log('Session-cookie swap flow — for sites you own / are authorized to test.\n');
console.log(`Target:      ${siteConfig.targetUrl}`);
console.log(`Wait range:  ${siteConfig.waitAfterLoadMs.min}-${siteConfig.waitAfterLoadMs.max} ms`);
console.log(`Cookie store: ${store.source}${store.source.includes('example') ? ' (config/cookies.json not found, using the example)' : ''}\n`);

if (store.errors.length) {
  store.errors.forEach((e) => console.error(`✖ ${e}`));
  process.exit(1);
}
const warnings = validateCookiesAgainstUrl(store.cookies, siteConfig.targetUrl);
warnings.forEach((w) => console.warn(`⚠ ${w}`));

const browser = await chromium.launch({ headless: !headed, slowMo: headed ? 250 : 0 });
try {
  const { context, page, metrics } = await runSessionCookieFlow(browser, {
    siteConfig,
    cookies: store.cookies,
    onStep: (m) => console.log(`  ${m}`),
  });

  const outDir = path.resolve('runs', new Date().toISOString().replace(/[:.]/g, '-'));
  mkdirSync(outDir, { recursive: true });
  const screenshot = path.join(outDir, 'final.png');
  await page.screenshot({ path: screenshot, fullPage: true });

  console.log(`\nFinal page title: "${await page.title()}"`);
  console.log(
    `Active cookies:   ${metrics.finalCookies.map((c) => `${c.name}=${c.value}`).join('; ') || '(none)'}`
  );
  console.log(`Screenshot:       ${path.relative(process.cwd(), screenshot)}`);

  if (headed && keepOpenMs > 0) {
    console.log(`\nKeeping the browser open for ${keepOpenMs} ms so you can look around...`);
    await page.waitForTimeout(keepOpenMs);
  }
  await context.close();
  console.log('✔ Flow complete');
} finally {
  await browser.close();
}
