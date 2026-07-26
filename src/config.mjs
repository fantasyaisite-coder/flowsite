// Loads and validates the two pieces of "admin panel" state:
//   config/site.config.json  -> which URL the flow targets + timing/verification
//   config/cookies.json      -> the stored test session cookies to inject
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function readJson(relPath) {
  return JSON.parse(readFileSync(path.join(ROOT, relPath), 'utf8'));
}

export function loadSiteConfig() {
  const raw = readJson('config/site.config.json');
  const config = {
    targetUrl: raw.targetUrl,
    waitUntil: raw.waitUntil ?? 'load',
    waitAfterLoadMs: {
      min: raw.waitAfterLoadMs?.min ?? 2000,
      max: raw.waitAfterLoadMs?.max ?? 4000,
    },
    reloadAfterInject: raw.reloadAfterInject !== false,
    expect: {
      signedOutIndicator: raw.expect?.signedOutIndicator ?? null,
      signedInIndicator: raw.expect?.signedInIndicator ?? null,
    },
  };

  if (!config.targetUrl) {
    throw new Error('config/site.config.json: "targetUrl" is required');
  }
  new URL(config.targetUrl); // throws on invalid URL
  if (
    config.waitAfterLoadMs.min < 0 ||
    config.waitAfterLoadMs.max < config.waitAfterLoadMs.min
  ) {
    throw new Error('config/site.config.json: invalid waitAfterLoadMs range');
  }
  return config;
}

export function loadCookieStore() {
  const primary = path.join(ROOT, 'config/cookies.json');
  const fallback = path.join(ROOT, 'config/cookies.example.json');
  const source = existsSync(primary) ? primary : fallback;

  const raw = JSON.parse(readFileSync(source, 'utf8'));
  const cookies = raw.cookies ?? [];
  const errors = [];

  if (!Array.isArray(cookies) || cookies.length === 0) {
    errors.push(`cookie store at ${path.relative(ROOT, source)} contains no cookies`);
  }
  cookies.forEach((c, i) => {
    if (!c.name) errors.push(`cookie[${i}]: missing "name"`);
    if (typeof c.value !== 'string') errors.push(`cookie[${i}]: missing "value" (string)`);
    if (!c.url && !c.domain) errors.push(`cookie[${i}]: needs either "url" or "domain"`);
    if (c.domain && !c.path) errors.push(`cookie[${i}]: "path" is required when using "domain"`);
  });

  return { cookies, source: path.relative(ROOT, source), errors };
}

/** Cookies whose domain doesn't match the target host are silently ignored by
 *  browsers — better to warn loudly here than produce a confusing test run. */
export function validateCookiesAgainstUrl(cookies, targetUrl) {
  const host = new URL(targetUrl).hostname;
  const warnings = [];
  for (const c of cookies) {
    if (c.url) {
      const cookieHost = new URL(c.url).hostname;
      if (cookieHost !== host) {
        warnings.push(`cookie "${c.name}" url host "${cookieHost}" != target host "${host}"`);
      }
    } else if (c.domain) {
      const d = c.domain.replace(/^\./, '');
      if (!(host === d || host.endsWith('.' + d))) {
        warnings.push(
          `cookie "${c.name}" domain "${c.domain}" does not match target host "${host}" — browsers would ignore it`
        );
      }
    }
  }
  return warnings;
}
