// Parses pasted cookie blobs in the formats people actually copy out of browsers:
//   1. Raw Cookie header:        session=abc123; uid=42; theme=dark
//   2. JSON exports:             Cookie-Editor / EditThisCookie arrays, Playwright storageState
//   3. Netscape cookie.txt:      tab-separated lines, "#HttpOnly_" prefix supported
// Normalizes everything into Playwright-style cookie objects.

function normalizeCookie(c, label, warnings) {
  if (!c || typeof c !== 'object') {
    warnings.push(`${label}: not an object — skipped`);
    return null;
  }
  if (!c.name) {
    warnings.push(`${label}: missing "name" — skipped`);
    return null;
  }
  const out = {
    name: String(c.name),
    value: typeof c.value === 'string' ? c.value : String(c.value ?? ''),
  };
  if (c.url) out.url = String(c.url);
  else if (c.domain) {
    out.domain = String(c.domain);
    out.path = c.path || '/';
  } else {
    out.path = c.path || '/'; // domain/url fallback happens later
  }
  if (c.httpOnly === true) out.httpOnly = true;
  if (c.secure === true) out.secure = true;

  let exp = c.expires ?? c.expirationDate ?? c.expiry;
  if (typeof exp === 'number' && exp > 0) {
    if (exp > 1e12) exp = Math.floor(exp / 1000); // milliseconds → seconds
    out.expires = Math.floor(exp);
  }
  if (typeof c.sameSite === 'string') {
    const map = { lax: 'Lax', strict: 'Strict', none: 'None', no_restriction: 'None' };
    const v = map[c.sameSite.toLowerCase()];
    if (v) out.sameSite = v;
  }
  if (out.sameSite === 'None' && !out.secure) {
    warnings.push(`"${out.name}": sameSite=None without secure — browsers reject it; mark it secure`);
  }
  return out;
}

/** @returns {{cookies: object[], warnings: string[], errors: string[]}} */
export function parseCookieText(text, { defaultUrl } = {}) {
  const warnings = [];
  const errors = [];
  const raw = (text ?? '').trim();
  if (!raw) return { cookies: [], warnings, errors: ['the paste box is empty'] };

  let cookies = [];

  // --- format 1: JSON export ---
  if (raw.startsWith('[') || raw.startsWith('{')) {
    try {
      const parsed = JSON.parse(raw);
      const arr = Array.isArray(parsed) ? parsed : parsed.cookies;
      if (Array.isArray(arr)) {
        cookies = arr
          .map((c, i) => normalizeCookie(c, `cookie[${i}]`, warnings))
          .filter(Boolean);
      } else {
        warnings.push('JSON parsed but contained no cookie array — trying text formats instead');
      }
    } catch {
      warnings.push('looks like JSON but failed to parse — trying text formats instead');
    }
  }

  if (!cookies.length) {
    const lines = raw.split('\n').map((l) => l.trimEnd()).filter((l) => l.trim().length);

    // --- format 2: Netscape cookie.txt (tab-separated) ---
    if (lines.some((l) => l.includes('\t') || l.startsWith('#HttpOnly_'))) {
      lines.forEach((line, i) => {
        let httpOnly = false;
        let l = line;
        if (l.startsWith('#HttpOnly_')) {
          httpOnly = true;
          l = l.slice('#HttpOnly_'.length);
        } else if (l.startsWith('#')) {
          return; // comment line
        }
        const parts = l.split('\t');
        if (parts.length < 7) {
          warnings.push(`line ${i + 1}: expected 7 tab-separated fields, got ${parts.length} — skipped`);
          return;
        }
        const [domain, , path, secure, expiry, name, ...rest] = parts;
        const c = {
          name,
          value: rest.join('\t'), // cookie values themselves may contain tabs
          domain,
          path: path || '/',
          httpOnly,
        };
        if (secure.trim().toUpperCase() === 'TRUE') c.secure = true;
        const exp = Number(expiry);
        if (Number.isFinite(exp) && exp > 0) c.expires = exp;
        const n = normalizeCookie(c, `line ${i + 1}`, warnings);
        if (n) cookies.push(n);
      });
    } else {
      // --- format 3: raw Cookie header string(s) ---
      const joined = lines.join('; ');
      joined.split(';').forEach((pair) => {
        const t = pair.trim();
        if (!t) return;
        const eq = t.indexOf('=');
        if (eq <= 0) {
          warnings.push(`skipped "${t.slice(0, 40)}" — not a name=value pair`);
          return;
        }
        cookies.push({ name: t.slice(0, eq).trim(), value: t.slice(eq + 1).trim(), path: '/' });
      });
      if (cookies.length && defaultUrl) {
        warnings.push(
          `raw-header paste has no domain — pinned ${cookies.length} cookie(s) to your target URL host (${new URL(defaultUrl).hostname})`
        );
      }
    }
  }

  // Fallback: cookies without domain/url get pinned to the target URL.
  for (const c of cookies) {
    if (!c.domain && !c.url) {
      if (defaultUrl) {
        c.url = defaultUrl;
        delete c.path; // url-form cookies must not carry path
      } else {
        errors.push(`"${c.name}" has no domain and no target URL is set to pin it to`);
      }
    }
  }

  // Deduplicate by name + scope (last one wins).
  const seen = new Map();
  for (const c of cookies) {
    seen.set(`${c.name}|${c.domain || c.url || ''}`, c);
  }
  cookies = [...seen.values()];

  if (!cookies.length && !errors.length) {
    errors.push('no valid cookies could be parsed from that paste');
  }
  return { cookies, warnings, errors };
}
