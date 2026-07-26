// The core QA flow, usable from both the Playwright test and the CLI:
//
//   1. open the target URL in a FRESH browser context (loads fully, like a
//      normal first-time visitor — the site sets its default cookies)
//   2. wait a human-like 2-4 s (configurable)
//   3. clear every cookie the site set
//   4. inject the stored test session cookies
//   5. reload so the next request carries the injected cookies
//
// Only ever run this against sites you own or are explicitly authorized to test.

export async function runSessionCookieFlow(browser, { siteConfig, cookies, afterContext, onStep = () => {} }) {
  const t0 = Date.now();
  const stamp = () => ((Date.now() - t0) / 1000).toFixed(1).padStart(5) + 's';
  const step = (msg) => onStep(`[${stamp()}] ${msg}`);

  // Fresh isolated context == a clean browser profile with zero cookies carried in.
  const context = await browser.newContext();
  const page = await context.newPage();
  if (afterContext) await afterContext(context, page);
  step('opened a fresh, isolated browser context (clean profile, empty cookie jar)');

  const response = await page.goto(siteConfig.targetUrl, {
    waitUntil: siteConfig.waitUntil,
    timeout: 30_000,
  });
  if (!response) throw new Error(`no response when navigating to ${siteConfig.targetUrl}`);
  step(`loaded ${siteConfig.targetUrl} -> ${response.status()} (waitUntil: ${siteConfig.waitUntil})`);
  const cookiesAfterLoad = await context.cookies({ url: siteConfig.targetUrl });

  const { min, max } = siteConfig.waitAfterLoadMs;
  const waitMs = Math.round(min + Math.random() * Math.max(0, max - min));
  step(`waiting ${waitMs} ms (configured range ${min}-${max} ms), like a real visitor`);
  await page.waitForTimeout(waitMs);

  await context.clearCookies();
  const cookiesAfterClear = await context.cookies({ url: siteConfig.targetUrl });
  step(`cleared the site's default cookies (${cookiesAfterLoad.length} removed)`);

  await context.addCookies(cookies);
  const cookiesAfterInject = await context.cookies({ url: siteConfig.targetUrl });
  step(`injected ${cookies.length} stored test cookie(s): ${cookies.map((c) => c.name).join(', ')}`);

  let reloadStatus = null;
  if (siteConfig.reloadAfterInject) {
    const reloadRes = await page.reload({ waitUntil: siteConfig.waitUntil });
    reloadStatus = reloadRes?.status() ?? null;
    step(`reloaded page -> ${reloadStatus}; injected cookies are now in effect`);
  }

  const finalCookies = await context.cookies({ url: siteConfig.targetUrl });

  return {
    context,
    page,
    metrics: {
      initialStatus: response.status(),
      reloadStatus,
      waitMs,
      cookiesAfterLoad,
      cookiesAfterClear,
      cookiesAfterInject,
      finalCookies,
    },
  };
}
