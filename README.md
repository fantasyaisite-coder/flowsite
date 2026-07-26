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
| `/admin` | Set the target URL, wait window, indicators; **browse-into-site paths** (post-login navigation with per-page screenshots); **bulk-paste all cookies at once** (raw header string, Cookie-Editor/EditThisCookie JSON, Netscape `cookie.txt`, or storageState — domain-less pastes are pinned to the target host), or add/delete cookies one by one |

Config lives in `DATA_DIR` (default `./data`, a disk on Render). Env vars: `ADMIN_TOKEN` (required — admin password), `ALLOWED_HOSTS` (comma-separated host allow-list), `PORT`, `DEMO_TARGET=1` (bundled demo site in-container), `TARGET_URL` / `COOKIES_JSON` / `WAIT_UNTIL` / `BROWSE_PATHS` (first-boot seeds; `domcontentloaded` is the default event), `FLOW_BLOCK_MEDIA` (default `1` — blocks images/fonts/media during runs to save RAM), `CHROMIUM_SINGLE_PROCESS` (default `1` — slim Chromium mode; set `0` if your target misbehaves). Screenshots are best-effort viewport captures — heavy/animated pages simply show a "skipped" step instead of failing the run.

### B. CLI + Playwright tests — `npm run flow` / `npm test`

The same flow, from the terminal or as an automated test suite (see `tests/`). Config comes from `config/site.config.json` + `config/cookies.json` (copy `cookies.example.json`; gitignored).

## Deploying to Render.com (free tier)

The repo ships a `render.yaml` configured for the **free plan** (no paid plan, no disk). Two ways to deploy:

### Option A — Blueprint (not paid; it's just an installer)

1. Render dashboard → **New → Blueprint** → pick this repo → branch `arena/019f9e18-flowsite`.
2. When prompted, set **ALLOWED_HOSTS** (your site's domain) — and optionally **TARGET_URL** + **COOKIES_JSON** (see "Free-tier persistence" below).
3. Apply. Render builds the Docker image (~3–5 min; official Playwright image, Chromium pre-installed), generates a secret `ADMIN_TOKEN` (Dashboard → Environment), and health-checks `/health`.

### Option B — plain free Web Service (no blueprint)

**B1 — Docker runtime (recommended)**

1. **New → Web Service** → connect the repo → branch `arena/019f9e18-flowsite`.
2. Set **Runtime = Docker** (Render usually auto-detects the `Dockerfile`; if it picked "Node", change it to Docker). The image is `node:22-bookworm-slim` with Chromium installed during build — pinned by `package-lock.json`, so no tag mismatches.
3. Instance type: **Free**. Under **Advanced**: Health Check Path = `/health`.
4. **Environment**: add `ADMIN_TOKEN` (your admin password — make one up), `ALLOWED_HOSTS`, `DEMO_TARGET=1`, optional `TARGET_URL` / `COOKIES_JSON`.
5. **Create Web Service**. First build takes ~3–6 min (pulling the Playwright image).
6. After it's live: open the URL, sign in at **/admin**, go to **/flow**.

**B2 — Native Node runtime (if Docker gives you trouble)**

- **Build Command:** `./render-build.sh`
- **Start Command:** `npm start`
- Same env vars as above. The script installs Chromium and its system libraries during build.

### Free-tier reality checks

- **Persistence:** free instances have an ephemeral filesystem and **spin down after ~15 min idle**, so admin-panel edits reset. To make settings permanent on the free plan:
  - set env var **`TARGET_URL`** = your site URL, and
  - set env var **`COOKIES_JSON`** = your cookies as a JSON array — use the **"⤓ Export as COOKIES_JSON"** button in the Admin panel to generate the exact value, paste it once, done.
- **RAM:** 512 MB with memory-slim browser flags (single process, media blocking) — fine for typical pages. If a run vanishes mid-way ("run not found") the instance restarted, which is almost always memory: keep `FLOW_BLOCK_MEDIA=1`, set `DEMO_TARGET=0` when not using the demo, try `waitUntil: domcontentloaded`, and very heavy pages may simply need a bigger instance.
- **Cold starts:** first request after idle takes ~30–60 s while the instance wakes.
- The seeded config points at the in-container demo site (`DEMO_TARGET=1`), so the **first run works immediately**; set `DEMO_TARGET=0` once you're pointed at your real site.
- All `/api/*` routes require the admin token. Don't share it publicly.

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
