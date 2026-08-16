import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Waves, Loader2, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../components/ui/Toast.jsx';

export default function Login() {
  const [tab, setTab] = useState('login');
  const [form, setForm] = useState({ email: '', password: '', name: '' });
  const [busy, setBusy] = useState(false);
  const { login, signup } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const user =
        tab === 'login'
          ? await login(form.email.trim(), form.password)
          : await signup({ email: form.email.trim(), password: form.password, name: form.name.trim() });

      toast(tab === 'login' ? 'Welcome back!' : 'Account created — welcome to Flow!', 'success');
      const dest = user.role === 'admin' ? '/admin/panel' : location.state?.from || '/dashboard';
      navigate(dest, { replace: true });
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden bg-ink-950 px-5 py-16">
      <div className="pointer-events-none absolute left-1/2 top-0 h-[520px] w-[820px] -translate-x-1/2 animate-glow rounded-full bg-flow-violet/18 blur-[130px]" />

      <Link
        to="/"
        className="absolute left-5 top-5 inline-flex items-center gap-2 text-sm text-white/50 transition hover:text-white sm:left-8 sm:top-8"
      >
        <ArrowLeft size={15} /> Back to site
      </Link>

      <div className="relative w-full max-w-md">
        <div className="text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-flow-violet via-flow-indigo to-flow-cyan shadow-[0_0_40px_-8px_rgba(124,92,255,.9)]">
            <Waves size={22} />
          </span>
          <h1 className="mt-5 font-display text-2xl font-bold">Sign in to Flow</h1>
          <p className="mt-2 text-sm text-white/50">Where the next wave of storytelling happens</p>
        </div>

        <div className="glass mt-8 rounded-2xl p-6 sm:p-7">
          <div className="grid grid-cols-2 gap-1 rounded-xl border border-white/10 bg-black/30 p-1">
            {['login', 'signup'].map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`rounded-lg py-2 text-sm font-medium capitalize transition ${
                  tab === t ? 'bg-white text-black' : 'text-white/60 hover:text-white'
                }`}
              >
                {t === 'login' ? 'Login' : 'Sign Up'}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="mt-6 space-y-4">
            {tab === 'signup' && (
              <div>
                <label htmlFor="name" className="mb-1.5 block text-xs font-medium text-white/60">
                  Full name
                </label>
                <input
                  id="name"
                  name="name"
                  value={form.name}
                  onChange={onChange}
                  required
                  autoComplete="name"
                  placeholder="Your name"
                  className="field"
                />
              </div>
            )}

            <div>
              <label htmlFor="email" className="mb-1.5 block text-xs font-medium text-white/60">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={onChange}
                required
                autoComplete="email"
                placeholder="you@example.com"
                className="field"
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-xs font-medium text-white/60">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                value={form.password}
                onChange={onChange}
                required
                minLength={6}
                autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
                placeholder="••••••••"
                className="field"
              />
            </div>

            <button type="submit" disabled={busy} className="btn-gradient w-full !py-3">
              {busy && <Loader2 size={16} className="animate-spin" />}
              {tab === 'login' ? 'Sign In' : 'Create account'}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-white/40">
            Admin?{' '}
            <Link to="/admin" className="text-flow-violet transition hover:text-flow-cyan">
              Admin sign in
            </Link>
          </p>
        </div>

        <p className="mt-6 rounded-xl border border-white/8 bg-white/[0.03] p-3.5 text-center text-xs leading-relaxed text-white/45">
          Demo account — <span className="text-white/70">demo@flowcreatorai.site</span> /{' '}
          <span className="text-white/70">demo1234</span>
        </p>
      </div>
    </div>
  );
}
