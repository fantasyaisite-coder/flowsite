import { test, expect } from '@playwright/test';
// @ts-ignore - plain-JS modules, no type declarations needed for the harness
import { loadSiteConfig, loadCookieStore, validateCookiesAgainstUrl } from '../src/config.mjs';
// @ts-ignore
import { runSessionCookieFlow } from '../src/flow.mjs';

const siteConfig = loadSiteConfig();
const store = loadCookieStore();

test.describe('session-cookie swap flow', () => {
  test('full load → wait 2–4 s → clear default cookies → inject stored cookies → verify', async ({
    browser,
  }) => {
    expect(store.errors, `cookie store errors:\n${store.errors.join('\n')}`).toHaveLength(0);
    const warnings = validateCookiesAgainstUrl(store.cookies, siteConfig.targetUrl);
    expect(warnings, `cookie/target mismatch:\n${warnings.join('\n')}`).toHaveLength(0);

    const { context, page, metrics } = await runSessionCookieFlow(browser, {
      siteConfig,
      cookies: store.cookies,
      onStep: (m: string) => console.log(m),
    });

    // 1. The full first load behaved like a real first-time visit:
    //    the site set its own default cookie; our session cookie was NOT there.
    expect(metrics.initialStatus).toBeLessThan(400);
    const loadedNames = metrics.cookiesAfterLoad.map((c: any) => c.name);
    expect(loadedNames).toContain('default_session');
    expect(loadedNames).not.toContain('session');

    // 2. The settle wait respected the configured 2–4 s window.
    expect(metrics.waitMs).toBeGreaterThanOrEqual(siteConfig.waitAfterLoadMs.min);
    expect(metrics.waitMs).toBeLessThanOrEqual(siteConfig.waitAfterLoadMs.max + 100);

    // 3. Clearing actually emptied the cookie jar.
    expect(metrics.cookiesAfterClear).toHaveLength(0);

    // 4. Every stored cookie was injected for the target origin.
    const injectedNames = metrics.cookiesAfterInject.map((c: any) => c.name);
    for (const c of store.cookies) {
      expect(injectedNames).toContain(c.name);
    }

    // 5. After reload the app now treats us as the injected session…
    await expect(page.locator('#identity')).toContainText(siteConfig.expect.signedInIndicator);
    await expect(page.locator('#identity')).not.toContainText(siteConfig.expect.signedOutIndicator);

    // …and the site's default cookie did not silently come back.
    const finalNames = metrics.finalCookies.map((c: any) => c.name);
    expect(finalNames).not.toContain('default_session');

    // 6. The injected session unlocks the protected page.
    const dashboardUrl = new URL('/dashboard', siteConfig.targetUrl).toString();
    const dash = await page.goto(dashboardUrl);
    expect(dash?.status()).toBe(200);
    await expect(page.locator('#user')).toHaveText(store.cookies.find((c: any) => c.name === 'session')!.value);

    await page.screenshot({ path: 'test-results/session-flow-final.png', fullPage: true });
    await context.close();
  });

  test('control: without the flow, the protected page stays unauthorized', async ({ page }) => {
    const res = await page.goto(new URL('/dashboard', siteConfig.targetUrl).toString());
    expect(res?.status()).toBe(401);
  });
});
