import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DATA_FILE = path.join(__dirname, 'data.json');

const PORT = Number(process.env.PORT || 8787);
const JWT_SECRET = process.env.JWT_SECRET || 'flow-dev-secret-change-me';
const PLAN_CREDITS = { Pro: 25000, Ultra: 45000, Unlimited: 999999 };

const app = express();
app.use(express.json());

/* ------------------------------ tiny JSON store ------------------------------ */

function seed() {
  return {
    users: [
      {
        id: 'u_admin',
        email: 'admin@flowcreatorai.site',
        name: 'Flow Admin',
        password: bcrypt.hashSync('admin1234', 10),
        role: 'admin',
        plan: 'Unlimited',
        credits: PLAN_CREDITS.Unlimited,
        creditsUsed: 0,
        joined: new Date().toISOString(),
      },
      {
        id: 'u_demo',
        email: 'demo@flowcreatorai.site',
        name: 'Demo Creator',
        password: bcrypt.hashSync('demo1234', 10),
        role: 'user',
        plan: 'Pro',
        credits: PLAN_CREDITS.Pro,
        creditsUsed: 8420,
        joined: new Date().toISOString(),
      },
    ],
  };
}

function load() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch {
    const db = seed();
    save(db);
    return db;
  }
}

function save(db) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2));
}

let db = load();

const publicUser = (u) => ({
  id: u.id,
  email: u.email,
  name: u.name,
  role: u.role,
  plan: u.plan,
  credits: u.credits,
});

/* --------------------------------- auth mw --------------------------------- */

function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Not authenticated' });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = db.users.find((u) => u.id === payload.sub);
    if (!user) return res.status(401).json({ error: 'Session expired' });
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid session' });
  }
}

function adminOnly(req, res, next) {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });
  next();
}

const sign = (user) => jwt.sign({ sub: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

/* ---------------------------------- routes --------------------------------- */

app.get('/api/health', (_req, res) => res.json({ ok: true, uptime: process.uptime() }));

app.post('/api/signup', (req, res) => {
  const { email, password, name } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'Email and password are required' });
  if (String(password).length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });
  if (db.users.some((u) => u.email.toLowerCase() === String(email).toLowerCase())) {
    return res.status(409).json({ error: 'An account with that email already exists' });
  }

  const user = {
    id: `u_${Date.now().toString(36)}`,
    email: String(email),
    name: name || String(email).split('@')[0],
    password: bcrypt.hashSync(String(password), 10),
    role: 'user',
    plan: 'Pro',
    credits: PLAN_CREDITS.Pro,
    creditsUsed: 0,
    joined: new Date().toISOString(),
  };

  db.users.push(user);
  save(db);
  res.status(201).json({ token: sign(user), user: publicUser(user) });
});

app.post('/api/login', (req, res) => {
  const { email, password } = req.body || {};
  const user = db.users.find((u) => u.email.toLowerCase() === String(email || '').toLowerCase());
  if (!user || !bcrypt.compareSync(String(password || ''), user.password)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  res.json({ token: sign(user), user: publicUser(user) });
});

app.get('/api/me', auth, (req, res) => res.json({ user: publicUser(req.user) }));

app.get('/api/dashboard', auth, (req, res) => {
  const u = req.user;
  const seedNum = [...u.id].reduce((a, c) => a + c.charCodeAt(0), 0);
  const rnd = (n, offset = 0) => ((seedNum * 9301 + offset * 49297) % 233280) % n;

  const models = ['Veo 3.1', 'Imagen 4', 'Nano Banana', 'Nano Banana 2 Pro'];
  const prompts = [
    'Cinematic drone shot over a neon city at dusk',
    'Portrait of an astronaut, volumetric lighting',
    'Slow motion ink blooming in water, macro',
    'Golden hour surf sequence, anamorphic',
    'Product hero shot on reflective black glass',
    'Storyboard frame: rain-soaked alley chase',
  ];
  const whens = ['2 hours ago', '5 hours ago', 'Yesterday', '2 days ago', '3 days ago', 'Last week'];

  const history = Array.from({ length: 6 }, (_, i) => ({
    id: `g_${i}`,
    type: i % 3 === 0 ? 'video' : 'image',
    model: models[(rnd(4, i) + i) % 4],
    prompt: prompts[(rnd(6, i) + i) % 6],
    when: whens[i],
    credits: i % 3 === 0 ? 120 : 20,
  }));

  const total = PLAN_CREDITS[u.plan] ?? PLAN_CREDITS.Pro;
  const reset = new Date();
  reset.setDate(reset.getDate() + 30 - (new Date().getDate() % 30));

  res.json({
    creditsTotal: total,
    creditsUsed: Math.min(u.creditsUsed ?? 0, total),
    videos: 40 + rnd(120),
    images: 90 + rnd(400),
    sessionRenews: 'in 24h',
    sessionToken: `flow_sess_${u.id}_${Buffer.from(u.email).toString('base64url').slice(0, 12)}`,
    resetsOn: reset.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    history,
  });
});

app.get('/api/admin/users', auth, adminOnly, (_req, res) => {
  const users = db.users.map((u) => ({
    id: u.id,
    email: u.email,
    name: u.name,
    role: u.role,
    plan: u.plan,
    credits: u.credits,
    joined: new Date(u.joined).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }),
  }));

  res.json({
    users,
    summary: {
      totalUsers: users.length,
      totalCredits: users.reduce((a, u) => a + (u.plan === 'Unlimited' ? 0 : u.credits), 0),
      totalVideos: users.length * 214,
    },
  });
});

app.patch('/api/admin/users/:id', auth, adminOnly, (req, res) => {
  const user = db.users.find((u) => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  const { plan } = req.body || {};
  if (plan && PLAN_CREDITS[plan]) {
    user.plan = plan;
    user.credits = PLAN_CREDITS[plan];
  }
  save(db);
  res.json({ user: publicUser(user) });
});

app.delete('/api/admin/users/:id', auth, adminOnly, (req, res) => {
  const target = db.users.find((u) => u.id === req.params.id);
  if (!target) return res.status(404).json({ error: 'User not found' });
  if (target.role === 'admin') return res.status(400).json({ error: 'Cannot remove an administrator' });
  db.users = db.users.filter((u) => u.id !== req.params.id);
  save(db);
  res.json({ ok: true });
});

/* ----------------------- serve built SPA in production ---------------------- */

const dist = path.join(ROOT, 'dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(dist, 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[api] Flow API listening on http://0.0.0.0:${PORT}`);
});
