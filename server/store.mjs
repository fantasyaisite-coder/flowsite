// Persistent runtime store for the web panel ("admin panel" state).
// Lives in DATA_DIR (a Render disk in production, ./data locally) so the admin
// can edit settings + cookies at runtime without redeploying.
//
// Seeding order on first boot:
//   settings: env TARGET_URL -> repo config/site.config.json -> defaults
//   cookies:  env COOKIES_JSON (JSON array) -> repo config/cookies.json -> config/cookies.example.json
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateCookiesAgainstUrl } from '../src/config.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const DATA_DIR = process.env.DATA_DIR || path.join(ROOT, 'data');

const SETTINGS_FILE = path.join(DATA_DIR, 'settings.json');
const COOKIES_FILE = path.join(DATA_DIR, 'cookies.json');

const readJson = (file, fallback = null) => {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return fallback;
  }
};
const writeJson = (file, data) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
};
const repoConfig = (rel) => readJson(path.join(ROOT, rel));

const DEFAULT_SETTINGS = {
  targetUrl: 'http://127.0.0.1:4310/',
  waitUntil: 'domcontentloaded',
  waitAfterLoadMs: { min: 2000, max: 4000 },
  expect: { signedOutIndicator: 'Guest', signedInIndicator: 'Signed in' },
  browsePaths: [],
};

export function allowedHosts() {
  return (process.env.ALLOWED_HOSTS || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

/** When ALLOWED_HOSTS is set, the panel refuses to target anything else. */
export function assertUrlAllowed(urlStr) {
  const list = allowedHosts();
  if (!list.length) return;
  const host = new URL(urlStr).hostname.toLowerCase();
  const ok = list.some((d) => host === d || host.endsWith('.' + d));
  if (!ok) {
    const err = new Error(
      `host "${host}" is not in ALLOWED_HOSTS (${list.join(', ')})`
    );
    err.status = 400;
    throw err;
  }
}

export function getSettings() {
  let s = readJson(SETTINGS_FILE);
  if (!s) {
    const repo = repoConfig('config/site.config.json') || {};
    s = {
      ...DEFAULT_SETTINGS,
      ...repo,
      targetUrl: process.env.TARGET_URL || repo.targetUrl || DEFAULT_SETTINGS.targetUrl,
      waitAfterLoadMs: {
        ...DEFAULT_SETTINGS.waitAfterLoadMs,
        ...(repo.waitAfterLoadMs || {}),
      },
      expect: { ...DEFAULT_SETTINGS.expect, ...(repo.expect || {}) },
      browsePaths: Array.isArray(repo.browsePaths) ? repo.browsePaths : [],
    };
    // Env seeds — free-tier persistence without a disk.
    if (['load', 'domcontentloaded', 'networkidle', 'commit'].includes(process.env.WAIT_UNTIL)) {
      s.waitUntil = process.env.WAIT_UNTIL;
    }
    if (process.env.BROWSE_PATHS) {
      s.browsePaths = process.env.BROWSE_PATHS.split(',').map((x) => x.trim()).filter(Boolean);
    }
    writeJson(SETTINGS_FILE, s);
  }
  delete s.$comment; // config-file comments don't belong to runtime settings
  return s;
}

export function saveSettings(patch) {
  const next = { ...getSettings() };

  if (patch.targetUrl !== undefined) {
    const url = new URL(patch.targetUrl); // throws on invalid
    if (!['http:', 'https:'].includes(url.protocol)) {
      const err = new Error('targetUrl must be http(s)');
      err.status = 400;
      throw err;
    }
    assertUrlAllowed(url.toString());
    next.targetUrl = url.toString();
  }
  if (patch.waitUntil !== undefined) {
    if (!['load', 'domcontentloaded', 'networkidle', 'commit'].includes(patch.waitUntil)) {
      const err = new Error('waitUntil must be load | domcontentloaded | networkidle | commit');
      err.status = 400;
      throw err;
    }
    next.waitUntil = patch.waitUntil;
  }
  if (patch.waitAfterLoadMs) {
    const min = Number(patch.waitAfterLoadMs.min);
    const max = Number(patch.waitAfterLoadMs.max);
    if (!(min >= 0) || !(max >= min) || max > 120_000) {
      const err = new Error('waitAfterLoadMs must satisfy 0 <= min <= max <= 120000');
      err.status = 400;
      throw err;
    }
    next.waitAfterLoadMs = { min, max };
  }
  if (patch.expect) {
    next.expect = {
      signedOutIndicator: patch.expect.signedOutIndicator ?? null,
      signedInIndicator: patch.expect.signedInIndicator ?? null,
    };
  }
  if (patch.browsePaths !== undefined) {
    const arr = Array.isArray(patch.browsePaths) ? patch.browsePaths : [];
    const targetHost = new URL(next.targetUrl).hostname;
    const clean = [];
    for (const p of arr.slice(0, 5)) {
      const s = String(p).trim();
      if (!s) continue;
      if (s.startsWith('/')) {
        clean.push(s);
      } else {
        try {
          const u = new URL(s);
          if (u.hostname === targetHost) clean.push(u.pathname + u.search);
        } catch { /* not a URL — skip */ }
      }
    }
    next.browsePaths = clean; // normalized to same-origin paths
  }

  writeJson(SETTINGS_FILE, next);
  return next;
}

export function listCookies() {
  let data = readJson(COOKIES_FILE);
  if (!data) {
    if (process.env.COOKIES_JSON) {
      try {
        data = { cookies: JSON.parse(process.env.COOKIES_JSON) };
      } catch {
        throw new Error('COOKIES_JSON env var is not valid JSON');
      }
    } else {
      data = repoConfig('config/cookies.json') || repoConfig('config/cookies.example.json') || { cookies: [] };
    }
    writeJson(COOKIES_FILE, data);
  }
  return data.cookies || [];
}

export function validateCookie(cookie) {
  const errors = [];
  if (!cookie?.name) errors.push('"name" is required');
  if (typeof cookie?.value !== 'string') errors.push('"value" (string) is required');
  if (!cookie?.domain && !cookie?.url) errors.push('either "domain" or "url" is required');
  if (cookie?.secure && cookie?.url && cookie.url.startsWith('http://')) {
    errors.push('secure cookies need an https url');
  }
  return errors;
}

export function upsertCookie(cookie) {
  const errors = validateCookie(cookie);
  if (errors.length) {
    const err = new Error(errors.join('; '));
    err.status = 400;
    throw err;
  }
  const normalized = {
    name: cookie.name,
    value: cookie.value,
    ...(cookie.url ? { url: cookie.url } : { domain: cookie.domain, path: cookie.path || '/' }),
    ...(cookie.httpOnly ? { httpOnly: true } : {}),
    ...(cookie.secure ? { secure: true } : {}),
  };
  const cookies = listCookies().filter(
    (c) => !(c.name === normalized.name && (c.domain || c.url) === (normalized.domain || normalized.url))
  );
  cookies.push(normalized);
  writeJson(COOKIES_FILE, { cookies });
  return cookies;
}

export function deleteCookie(name, domain) {
  const cookies = listCookies().filter(
    (c) => !(c.name === name && (domain ? c.domain === domain : true))
  );
  writeJson(COOKIES_FILE, { cookies });
  return cookies;
}

const cookieKey = (c) => `${c.name}|${c.domain || c.url || ''}`;

export function mergeCookies(list) {
  const merged = [...listCookies()];
  for (const c of list) {
    const i = merged.findIndex((x) => cookieKey(x) === cookieKey(c));
    if (i >= 0) merged[i] = c;
    else merged.push(c);
  }
  writeJson(COOKIES_FILE, { cookies: merged });
  return merged;
}

export function replaceAllCookies(list) {
  writeJson(COOKIES_FILE, { cookies: list });
  return list;
}

export function cookieTargetWarnings() {
  const settings = getSettings();
  return validateCookiesAgainstUrl(listCookies(), settings.targetUrl);
}
