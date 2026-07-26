# flowsite — session-cookie swap QA harness + web panel

Reproduces this exact test flow against a site you own:

1. **Full load** of the configured URL in a fresh, real browser (no cookies carried in — like a first-time visitor). The site sets its default cookies.
2. **Wait 2–4 s** (configurable), like a real visitor settling.
3. **Clear the site's default cookies** completely.
4. **Inject the stored test session cookies**.
5. **Reload** so the injected cookies take effect, then **verify** — with live step logs, a final screenshot, and a protected-page check.

> ⚠️ **Authorized testing only.** Point this at sites **you own** or have **explicit written permission** to test. The flow runs in **the server's own headless browser** — that's the only way cookie injection can work at all (browsers don't let one origin touch another's cookies), and it's what makes this a legitimate testing tool: you operate it, you see the result, nobody else's browser is involved. Keep `ADMIN_TOKEN` secret and set `ALLOWED_HOSTS` to your domain.

## Two ways to use it

### A. Web panel (deployable) — `npm start`

| Page | What it does |
|---|---|
| `/` | Homepage with the **Access Flow** button |
| `/flow` | Starts a run, streams every step live, shows the final screenshot + verification |
| `/admin` | Set the target URL, wait window, indicators; add/list/delete stored test cookies |

Config lives in `DATA_DIR` (default `./data`, a disk on Render). Env vars: `ADMIN_TOKEN` (required — admin password), `ALLOWED_HOSTS` (comma-separated host allow-list), `PORT`, `DEMO_TARGET=1` (bundled demo site in-container), `TARGET_URL` / `COOKIES_JSON` (first-boot seeds).

### B. CLI + Playwright tests — `npm run flow` / `npm test`

The same flow, from the terminal or as an automated test suite (see `tests/`). Config comes from `config/site.config.json` + `config/cookies.json` (copy `cookies.example.json`; gitignored).

## Deploying to Render.com

The repo is a ready **Blueprint** (`render.yaml` + `Dockerfile`, official Playwright image with Chromium pre-installed):

1. Push this repo to GitHub (already done if you're reading it there).
2. Render dashboard → **New → Blueprint** → pick the repo → it detects `render.yaml`.
3. When asked, set **ALLOWED_HOSTS** to your site's domain (e.g. `mysite.com,www.mysite.com`). 
4. Deploy. Render builds the Docker image (~2–4 min), generates a secret **ADMIN_TOKEN** (Dashboard → Environment to view it), mounts a 1 GB disk at `/var/data`, and health-checks `/health`.
5. Open your URL → **Admin** → sign in with the token. The seeded config points at the in-container demo site (`DEMO_TARGET=1`), so your very first run works out of the box. Set `DEMO_TARGET=0` and your real URL when ready.

Production notes:

- **Persistent disk** keeps admin settings/cookies across restarts (paid plans; on the free plan remove the `disk:` block — settings become ephemeral, so seed via `TARGET_URL`/`COOKIES_JSON` env vars instead).
- Free/starter services **spin down** when idle — the first request after idle may take ~30–60 s.
- All `/api/*` routes require the admin token. Don't expose it publicly.

## Local quick start

```bash
npm install
npm run install:browsers     # or use the Dockerfile
ADMIN_TOKEN=dev123 DEMO_TARGET=1 npm start
# open http://localhost:3000  → Access Flow
```

Automated flow test (CLI harness, no panel):

```bash
npm test                     # full clear→inject→verify suite against the demo site
npm run flow                 # watch it happen in a real browser window
```

## Project layout

```
server/index.mjs             # Express web panel (auth, API, static UI)
server/store.mjs             # persistent settings + cookie store (DATA_DIR)
server/runner.mjs            # headless-Chromium run executor
public/                      # homepage, /flow, /admin UI
src/flow.mjs                 # the core flow (used by panel, CLI, and tests)
src/config.mjs               # config loading + cookie/target validation
config/site.config.json      # CLI/test target ("admin-set" URL)
config/cookies.example.json  # template for stored test cookies
scripts/test-target-server.mjs # demo "other website" (swap for your real one)
scripts/run-flow.mjs         # visible step-by-step CLI run
scripts/cookies-manager.mjs  # CLI admin for the cookie store
tests/session-cookies.spec.ts  # automated end-to-end verification
Dockerfile / render.yaml     # Render deployment
```
