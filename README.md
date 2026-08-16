# Flow — flowcreatorai.site clone

A full, working rebuild of [flowcreatorai.site](https://flowcreatorai.site/) — the "Flow" AI
video-generation reseller portal — as a React + Vite + Tailwind SPA with a real Express/JWT
backend powering auth, the member dashboard and the admin panel.

## Stack

| Layer    | Tech                                                     |
| -------- | -------------------------------------------------------- |
| Frontend | React 18, React Router 6, Vite 5, Tailwind CSS 3          |
| Icons    | lucide-react                                              |
| Backend  | Express 4, JSON file store, bcryptjs + jsonwebtoken (JWT) |

## Getting started

```bash
npm install
npm run dev
```

`npm run dev` runs both processes concurrently:

- **web** — Vite dev server on `:5173` (proxies `/api` → `:8787`)
- **api** — Express API on `:8787`

Production:

```bash
npm run build   # bundle the SPA into dist/
npm start       # Express serves the API *and* the built SPA on :8787
```

## Demo accounts

| Role  | Email                        | Password    |
| ----- | ---------------------------- | ----------- |
| User  | `demo@flowcreatorai.site`    | `demo1234`  |
| Admin | `admin@flowcreatorai.site`   | `admin1234` |

## Routes

| Route           | Description                                              |
| --------------- | -------------------------------------------------------- |
| `/`             | Landing page (all marketing sections)                     |
| `/login`        | Tabbed user login / sign-up                               |
| `/admin`        | Admin sign-in                                             |
| `/dashboard`    | Member dashboard — protected, requires a session          |
| `/admin/panel`  | Admin panel — protected, requires `role: admin`           |
| `*`             | 404                                                       |

## Landing sections

Hero with the signature 7-column drifting artwork collage · "Made with Flow" tutorial carousel
(YouTube) · animated count-up stats + "Powered by" marquee · Next-Gen AI Models (Veo 3.1,
Imagen 4, Nano Banana, Nano Banana 2 Pro) · Features grid · Testimonials dual marquee ·
How It Works · Pricing (Pro / Ultra / Unlimited) · FAQ accordion (Bengali copy, as on the
original) · CTA · Footer.

## API

```
GET    /api/health
POST   /api/signup            { email, password, name }
POST   /api/login             { email, password }
GET    /api/me                            (auth)
GET    /api/dashboard                     (auth)
GET    /api/admin/users                   (auth + admin)
PATCH  /api/admin/users/:id   { plan }    (auth + admin)
DELETE /api/admin/users/:id               (auth + admin)
```

Users persist to `server/data.json` (git-ignored, seeded automatically on first run).
Set `JWT_SECRET` and `PORT` via env in production.

## Notes on the clone

- Copy, section order, pricing tiers, testimonials, stats and the Bengali FAQ text mirror the
  original site.
- The original's hero artwork is served from its own CDN; equivalent cinematic stills were
  generated locally into `src/assets/collage/` so the repo is fully self-contained.
- The original is a static Lovable front-end whose backend is not public — auth, the dashboard
  and the admin panel here are a real, working implementation rather than a mock.
