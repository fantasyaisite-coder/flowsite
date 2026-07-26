// flowsite web panel — admin sets a target URL + stored test cookies, and the
// flow runs in the server's own headless Chromium (steps streamed to the UI).
//
// Auth: ADMIN_TOKEN env var (required in production). All /api/* routes except
// login/health require it. Set ALLOWED_HOSTS to restrict where the flow may point.
import crypto from 'node:crypto';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import express from 'express';
import {
  getSettings,
  saveSettings,
  listCookies,
  upsertCookie,
  deleteCookie,
  mergeCookies,
  replaceAllCookies,
  validateCookie,
  cookieTargetWarnings,
  allowedHosts,
  assertUrlAllowed,
  DATA_DIR,
} from './store.mjs';
import { parseCookieText } from './cookieparse.mjs';
import { startRun, getRun, listRuns, isBusy } from './runner.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const PORT = Number(process.env.PORT || 3000);

let ADMIN_TOKEN = process.env.ADMIN_TOKEN;
if (!ADMIN_TOKEN) {
  ADMIN_TOKEN = crypto.randomBytes(16).toString('hex');
  console.warn(`⚠ ADMIN_TOKEN not set — using a random dev token for this boot: ${ADMIN_TOKEN}`);
}

const safeEqual = (a, b) => {
  const ba = Buffer.from(String(a ?? ''));
  const bb = Buffer.from(String(b ?? ''));
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
};

function tokenFrom(req) {
  const auth = req.headers.authorization;
  if (auth?.startsWith('Bearer ')) return auth.slice(7);
  const cookieHeader = req.headers.cookie || '';
  for (const part of cookieHeader.split(';')) {
    const [k, ...rest] = part.trim().split('=');
    if (k === 'fs_session') return decodeURIComponent(rest.join('='));
  }
  return null;
}

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));

function requireAuth(req, res, next) {
  if (safeEqual(tokenFrom(req), ADMIN_TOKEN)) return next();
  return res.status(401).json({ error: 'unauthorized' });
}

const wrap = (fn) => (req, res) => {
  try {
    fn(req, res);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
};

// ---------- public ----------
app.get('/health', (_req, res) => res.type('text').send('ok'));

app.post('/api/login', (req, res) => {
  if (!safeEqual(req.body?.token, ADMIN_TOKEN)) {
    return res.status(401).json({ error: 'invalid token' });
  }
  res.cookie('fs_session', ADMIN_TOKEN, {
    httpOnly: true,
    sameSite: 'lax',
    secure: req.secure,
    maxAge: 30 * 24 * 3600 * 1000,
  });
  res.json({ ok: true });
});

app.post('/api/logout', (_req, res) => {
  res.clearCookie('fs_session');
  res.json({ ok: true });
});

// ---------- protected API ----------
app.get('/api/auth', requireAuth, (_req, res) => res.json({ ok: true }));

app.get(
  '/api/settings',
  requireAuth,
  wrap((_req, res) => {
    res.json({
      settings: getSettings(),
      allowedHosts: allowedHosts(),
      cookieWarnings: cookieTargetWarnings(),
      busy: isBusy(),
    });
  })
);

app.put(
  '/api/settings',
  requireAuth,
  wrap((req, res) => {
    const saved = saveSettings(req.body || {});
    res.json({ settings: saved, cookieWarnings: cookieTargetWarnings() });
  })
);

app.get(
  '/api/cookies',
  requireAuth,
  wrap((_req, res) => res.json({ cookies: listCookies(), cookieWarnings: cookieTargetWarnings() }))
);

app.post(
  '/api/cookies',
  requireAuth,
  wrap((req, res) => res.json({ cookies: upsertCookie(req.body || {}) }))
);

app.delete(
  '/api/cookies',
  requireAuth,
  wrap((req, res) => {
    const { name, domain } = req.query;
    if (!name) return res.status(400).json({ error: '?name is required' });
    res.json({ cookies: deleteCookie(String(name), domain ? String(domain) : undefined) });
  })
);

// Bulk import: one big paste box — raw header string, JSON exports, or Netscape lines.
app.post(
  '/api/cookies/import',
  requireAuth,
  wrap((req, res) => {
    const { text, mode } = req.body || {};
    const settings = getSettings();
    const { cookies, warnings, errors } = parseCookieText(String(text ?? ''), {
      defaultUrl: settings.targetUrl,
    });
    if (errors.length) {
      return res.status(400).json({ error: errors[0], errors, warnings });
    }
    const invalid = [];
    cookies.forEach((c, i) => {
      const errs = validateCookie(c);
      if (errs.length) invalid.push(`cookie ${i + 1} "${c.name}": ${errs.join('; ')}`);
    });
    if (invalid.length) {
      return res.status(400).json({ error: invalid[0], errors: invalid, warnings });
    }
    const final =
      mode === 'replace' ? replaceAllCookies(cookies) : mergeCookies(cookies);
    res.json({
      imported: cookies.length,
      mode: mode === 'replace' ? 'replace' : 'merge',
      cookies: final,
      warnings,
      cookieWarnings: cookieTargetWarnings(),
    });
  })
);

app.post(
  '/api/run',
  requireAuth,
  wrap((req, res) => {
    const settings = getSettings();
    assertUrlAllowed(settings.targetUrl);
    const run = startRun({ settings, cookies: listCookies() });
    res.status(202).json({ id: run.id });
  })
);

app.get('/api/runs', requireAuth, (_req, res) => res.json({ runs: listRuns(), busy: isBusy() }));

app.get('/api/runs/:id', requireAuth, (req, res) => {
  const run = getRun(req.params.id);
  if (!run) return res.status(404).json({ error: 'run not found' });
  const { screenshotPath, _shotFiles, ...rest } = run;
  res.json({ run: rest });
});

app.get('/api/runs/:id/screenshot', requireAuth, (req, res) => {
  const run = getRun(req.params.id);
  if (!run) return res.status(404).json({ error: 'run not found' });
  const i = Number(req.query.index ?? 0);
  const files = run._shotFiles || (run.screenshotPath ? [run.screenshotPath] : []);
  if (!files[i]) return res.status(404).json({ error: 'no screenshot' });
  res.sendFile(files[i]);
});

// ---------- static UI (homepage, /flow, /admin) ----------
app.use(express.static(PUBLIC_DIR, { extensions: ['html'] }));

// Optional in-container demo site so a fresh deployment has something to run against.
if (process.env.DEMO_TARGET === '1') {
  const child = spawn(process.execPath, [path.join(ROOT, 'scripts/test-target-server.mjs')], {
    stdio: ['ignore', 'inherit', 'inherit'],
  });
  child.on('exit', (code) => console.warn(`demo target exited (${code})`));
  console.log('DEMO_TARGET=1 — demo site starting on http://127.0.0.1:4310/');
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`flowsite panel on http://0.0.0.0:${PORT} (data dir: ${DATA_DIR})`);
});
