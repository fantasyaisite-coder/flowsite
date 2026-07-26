// Runs the cookie-swap flow in the server's own headless Chromium and records
// each run (steps, result, screenshot) so the UI can poll and display it.
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright';
import { runSessionCookieFlow } from '../src/flow.mjs';
import { DATA_DIR } from './store.mjs';

const runs = new Map(); // id -> run
const MAX_KEPT_RUNS = 20;
let busy = false;

const clip = (s, n = 60) => (typeof s === 'string' && s.length > n ? s.slice(0, n) + '…' : s);

/** Memory from the container's perspective: os.freemem() reports the HOST's RAM on
 *  shared platforms like Render, which hides the real cgroup limit entirely. */
function memInfo() {
  const read = (p) => {
    try {
      const v = fs.readFileSync(p, 'utf8').trim();
      return v === 'max' ? null : Number(v);
    } catch {
      return null;
    }
  };
  const mb = (n) => (n == null ? '?' : Math.round(n / 1048576));
  const limit = read('/sys/fs/cgroup/memory.max') ?? read('/sys/fs/cgroup/memory/memory.limit_in_bytes');
  const used = read('/sys/fs/cgroup/memory.current') ?? read('/sys/fs/cgroup/memory/memory.usage_in_bytes');
  if (limit && limit < 1e15) return `container memory: ${mb(used)} / ${mb(limit)} MB used`;
  return `host free memory: ${mb(os.freemem())} MB (no cgroup limit detected)`;
}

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
      // Free-tier tuning: 512 MB instances OOM-kill the browser on heavy pages.
      const blockMedia = (process.env.FLOW_BLOCK_MEDIA ?? '1') !== '0';
      const singleProcess = (process.env.CHROMIUM_SINGLE_PROCESS ?? '1') !== '0';
      const args = [
        '--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu',
        '--disable-extensions', '--mute-audio', '--disable-software-rasterizer',
      ];
      if (singleProcess) args.push('--single-process', '--no-zygote');

      run.steps.push(`[  0.0s] ${memInfo()}; media blocking ${blockMedia ? 'on' : 'off'}; single-process ${singleProcess ? 'on' : 'off'}`);

      // Same-name cookies from an older + newer paste would both be sent in the
      // Cookie header and confuse the app — keep the most recently stored one.
      const deduped = new Map();
      for (const c of cookies) deduped.set(c.name, c);
      if (deduped.size !== cookies.length) {
        run.steps.push(
          `[  0.0s] ⚠ ${cookies.length - deduped.size} duplicate-name cookie(s) dropped (kept most recent): ` +
          cookies.filter((c, i) => cookies.findIndex((x) => x.name === c.name) !== i).map((c) => c.name).join(', ')
        );
      }
      const injectCookies = [...deduped.values()];

      browser = await chromium.launch({ headless: true, args });
      const siteConfig = {
        targetUrl: settings.targetUrl,
        waitUntil: settings.waitUntil || 'load',
        waitAfterLoadMs: settings.waitAfterLoadMs || { min: 2000, max: 4000 },
        reloadAfterInject: true,
        expect: settings.expect || {},
      };
      const { context, page, metrics } = await runSessionCookieFlow(browser, {
        siteConfig,
        cookies: injectCookies,
        onStep: (m) => run.steps.push(m),
        afterContext: blockMedia
          ? async (ctx) => {
              await ctx.route('**/*', (route) =>
                ['image', 'font', 'media'].includes(route.request().resourceType())
                  ? route.abort()
                  : route.continue()
              );
            }
          : undefined,
      });

      // Post-flow step logger with the same timestamp format as the flow itself.
      const t0 = Date.parse(run.startedAt);
      const step = (m) =>
        run.steps.push(`[${((Date.now() - t0) / 1000).toFixed(1).padStart(5)}s] ${m}`);

      // Screenshots are BEST-EFFORT and viewport-only: animated/heavy pages can
      // make capture hang, and that must never fail an otherwise-successful run.
      const shotDir = path.join(DATA_DIR, 'runs');
      fs.mkdirSync(shotDir, { recursive: true });
      const shotFiles = [];
      const takeShot = async (label) => {
        const file = path.join(shotDir, `${id}-${shotFiles.length}.png`);
        try {
          await page.screenshot({ path: file, fullPage: false, timeout: 15_000, animations: 'disabled' });
          shotFiles.push({ label, file });
          step(`screenshot saved: ${label}`);
        } catch (e) {
          step(`⚠ screenshot "${label}" skipped (${(e?.message || String(e)).split('\n')[0]}) — page too animated/heavy; run unaffected`);
        }
      };

      // Light-touch verification against the admin-configured indicators.
      let bodyText = '';
      try {
        bodyText = (await page.locator('body').innerText()).slice(0, 50_000);
      } catch { /* not fatal */ }

      const indicator = settings.expect?.signedInIndicator ?? null;
      run.result = {
        title: await page.title(),
        finalUrl: page.url(),
        initialStatus: metrics.initialStatus,
        reloadStatus: metrics.reloadStatus,
        waitMs: metrics.waitMs,
        cookiesAfterLoad: metrics.cookiesAfterLoad.map((c) => c.name),
        finalCookies: metrics.finalCookies.map((c) => `${c.name}=${clip(c.value)}`),
        verification: {
          signedInIndicator: indicator,
          signedInVisible: indicator != null ? bodyText.includes(indicator) : null,
          clearedDefaultsReappeared: metrics.finalCookies.some(
            (f) => !injectCookies.some((inj) => inj.name === f.name)
          ),
        },
        browse: [],
      };
      await takeShot('after reload');

      // Browse INTO the site with the injected session active, one path at a
      // time, screenshotting each. A bad page never kills the run.
      const paths = Array.isArray(settings.browsePaths) ? settings.browsePaths.slice(0, 5) : [];
      for (const p of paths) {
        let url;
        try {
          url = new URL(p, settings.targetUrl).toString();
        } catch {
          run.result.browse.push({ path: p, error: 'invalid path' });
          continue;
        }
        try {
          const nav = await page.goto(url, { waitUntil: siteConfig.waitUntil, timeout: 30_000 });
          let body = '';
          try { body = (await page.locator('body').innerText()).slice(0, 50_000); } catch {}
          const entry = {
            path: p,
            status: nav?.status() ?? null,
            title: await page.title(),
            finalUrl: page.url(),
            indicator: indicator != null ? body.includes(indicator) : null,
          };
          run.result.browse.push(entry);
          step(`browsed ${p} -> ${entry.status} "${clip(entry.title || '', 40)}"`);
          await takeShot(`browse ${p}`);
        } catch (e) {
          const msg = (e?.message || String(e)).split('\n')[0];
          run.result.browse.push({ path: p, error: msg });
          step(`✖ browse ${p} failed: ${msg}`);
        }
      }

      run.shots = shotFiles.map((s, i) => ({ index: i, label: s.label }));
      run._shotFiles = shotFiles.map((s) => s.file);
      run.hasScreenshot = shotFiles.length > 0;
      run.screenshotPath = shotFiles[0]?.file ?? null;
      run.status = 'done';
      await context.close();
    } catch (err) {
      run.status = 'error';
      run.error = err?.message || String(err);
      run.steps.push(`✖ ${run.error}`);
      if (/screenshot/i.test(run.error)) {
        run.steps.push('hint: screenshot capture stalled (heavy/animated page). Screenshots are best-effort — with current code the run continues without them.');
      } else if (/out of memory|target closed|browser has been closed|crashed/i.test(run.error)) {
        run.steps.push('hint: the browser process died — on the free 512 MB plan this is usually memory. FLOW_BLOCK_MEDIA=1 is already trimming images/fonts; a very heavy target page may need more RAM.');
      } else if (/timeout/i.test(run.error)) {
        run.steps.push('hint: page load timed out. Check the URL is reachable, or try waitUntil "domcontentloaded" in the admin panel (some sites load forever on slow assets).');
      }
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
    .map(({ screenshotPath, _shotFiles, ...r }) => r);
