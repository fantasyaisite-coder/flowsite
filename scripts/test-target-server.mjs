// A tiny self-contained "other website" to develop and demo the flow against.
// It mimics exactly what a real site does:
//   - fresh visitors get a default cookie (`default_session`) and see "Guest"
//   - requests carrying a `session` cookie are treated as signed in
//   - /dashboard only opens for signed-in sessions
//
// Replace this with your real site by changing config/site.config.json -> targetUrl.
import http from 'node:http';

const HOST = '127.0.0.1';
const PORT = Number(process.env.TARGET_PORT || 4310);

const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);

function parseCookies(header = '') {
  const out = {};
  for (const part of header.split(';')) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const i = trimmed.indexOf('=');
    out[trimmed.slice(0, i)] = decodeURIComponent(trimmed.slice(i + 1));
  }
  return out;
}

const page = (title, body) => `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${title}</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 640px; margin: 4rem auto; padding: 0 1rem; }
    h1 { color: #1a56db; }
    nav a { margin-right: 1rem; }
  </style>
</head>
<body>
  <nav><a href="/">Home</a><a href="/dashboard">Dashboard</a><a href="/api/whoami">whoami (json)</a></nav>
  ${body}
  <script>console.log('demo target page script ran');</script>
</body>
</html>`;

const server = http.createServer((req, res) => {
  const url = new URL(req.url ?? '/', `http://${HOST}:${PORT}`);
  const cookies = parseCookies(req.headers.cookie);
  const signedIn = typeof cookies.session === 'string' && cookies.session.length > 0;

  if (url.pathname === '/health') {
    res.writeHead(200, { 'content-type': 'text/plain' });
    return res.end('ok');
  }

  if (url.pathname === '/api/whoami') {
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ signedIn, cookies }, null, 2));
  }

  if (url.pathname === '/dashboard') {
    if (!signedIn) {
      res.writeHead(401, { 'content-type': 'text/html; charset=utf-8' });
      return res.end(page('Unauthorized', `<h1 id="identity">401 — no session cookie</h1>`));
    }
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    return res.end(
      page('Dashboard', `<h1 id="identity">Welcome to the QA dashboard</h1><p>Signed in as <strong id="user">${escapeHtml(cookies.session)}</strong></p>`)
    );
  }

  // Home page: like a real site, it assigns default cookies to fresh visitors.
  const headers = { 'content-type': 'text/html; charset=utf-8' };
  if (!signedIn) {
    headers['set-cookie'] = `default_session=guest-${Date.now()}; Path=/; SameSite=Lax`;
  }
  res.writeHead(200, headers);
  res.end(
    page(
      'Demo target site',
      signedIn
        ? `<h1 id="identity">Signed in as ${escapeHtml(cookies.session)}</h1><p>The injected session cookie is active.</p>`
        : `<h1 id="identity">Guest</h1><p>Default cookies were assigned to this visitor.</p>`
    )
  );
});

server.listen(PORT, HOST, () => {
  console.log(`Demo target site running at http://${HOST}:${PORT}/ (Ctrl+C to stop)`);
});
