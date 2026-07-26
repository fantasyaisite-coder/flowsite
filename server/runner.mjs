// Runs the cookie-swap flow in the server's own headless Chromium and records
// each run (steps, result, screenshot) so the UI can poll and display it.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { runSessionCookieFlow } from '../src/flow.mjs';
import { DATA_DIR } from './store.mjs';

const runs = new Map(); // id -> run
const MAX_KEPT_RUNS = 20;
let busy = false;

const clip = (s, n = 60) => (typeof s === 'string' && s.length > n ? s.slice(0, n) + '…' : s);

function evictOldRuns() {
  const all = [...runs.values()].sort((a, b) => (a.startedAt < b.startedAt ? -1 : 1));
  while (all.length > MAX_KEPT_RUNS) {
    const old = all.shift();
    runs.delete(old.id);
    if (old.screenshotPath) fs.rm(old.screenshotPath, { force: true }, () => {});
  }
}

export function startRun({ settings, cookies }) {
  if (busy) {
    const err = new Error('a run is already in progress — wait for it to finish');
    err.status = 409;
    err.runId = [...runs.values()].find((r) => r.status === 'running')?.id;
    throw err;
  }
  busy = true;
  evictOldRuns();

  const id = crypto.randomUUID();
  const run = {
    id,
    status: 'running',
    targetUrl: settings.targetUrl,
    steps: [],
    startedAt: new Date().toISOString(),
    finishedAt: null,
    error: null,
    result: null,
    hasScreenshot: false,
  };
  runs.set(id, run);

  (async () => {
    let browser;
    try {
      browser = await chromium.launch({
        headless: true,
        // memory-slim flags for small instances (Render free tier = 512 MB)
        args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--disable-extensions'],
      });
      const siteConfig = {
        targetUrl: settings.targetUrl,
        waitUntil: settings.waitUntil || 'load',
        waitAfterLoadMs: settings.waitAfterLoadMs || { min: 2000, max: 4000 },
        reloadAfterInject: true,
        expect: settings.expect || {},
      };
      const { context, page, metrics } = await runSessionCookieFlow(browser, {
        siteConfig,
        cookies,
        onStep: (m) => run.steps.push(m),
      });

      const shotDir = path.join(DATA_DIR, 'runs');
      fs.mkdirSync(shotDir, { recursive: true });
      const screenshotPath = path.join(shotDir, `${id}.png`);
      await page.screenshot({ path: screenshotPath, fullPage: true });

      // Light-touch verification against the admin-configured indicators.
      let bodyText = '';
      try {
        bodyText = (await page.locator('body').innerText()).slice(0, 50_000);
      } catch { /* page may have navigated oddly — not fatal */ }

      run.result = {
        title: await page.title(),
        finalUrl: page.url(),
        initialStatus: metrics.initialStatus,
        reloadStatus: metrics.reloadStatus,
        waitMs: metrics.waitMs,
        cookiesAfterLoad: metrics.cookiesAfterLoad.map((c) => c.name),
        finalCookies: metrics.finalCookies.map((c) => `${c.name}=${clip(c.value)}`),
        verification: {
          signedInIndicator: settings.expect?.signedInIndicator ?? null,
          signedInVisible:
            settings.expect?.signedInIndicator != null
              ? bodyText.includes(settings.expect.signedInIndicator)
              : null,
          clearedDefaultsReappeared: metrics.finalCookies.some(
            (f) => !cookies.some((inj) => inj.name === f.name)
          ),
        },
      };
      run.hasScreenshot = true;
      run.screenshotPath = screenshotPath;
      run.status = 'done';
      await context.close();
    } catch (err) {
      run.status = 'error';
      run.error = err?.message || String(err);
      run.steps.push(`✖ ${run.error}`);
    } finally {
      run.finishedAt = new Date().toISOString();
      await browser?.close().catch(() => {});
      busy = false;
    }
  })();

  return run;
}

export const getRun = (id) => runs.get(id) || null;
export const isBusy = () => busy;
export const listRuns = () =>
  [...runs.values()]
    .sort((a, b) => (a.startedAt < b.startedAt ? 1 : -1))
    .map(({ screenshotPath, ...r }) => r);
