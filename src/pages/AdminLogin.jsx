import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Loader2, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../components/ui/Toast.jsx';

export default function AdminLogin() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const user = await login(form.email.trim(), form.password);
      if (user.role !== 'admin') {
        toast('This account is not an administrator.', 'error');
        navigate('/dashboard', { replace: true });
        return;
      }
      toast('Signed in as administrator', 'success');
      navigate('/admin/panel', { replace: true });
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden bg-ink-950 px-5 py-16">
      <div className="pointer-events-none absolute left-1/2 top-0 h-[480px] w-[760px] -translate-x-1/2 rounded-full bg-flow-indigo/15 blur-[130px]" />

      <Link
        to="/"
        className="absolute left-5 top-5 inline-flex items-center gap-2 text-sm text-white/50 transition hover:text-white sm:left-8 sm:top-8"
      >
        <ArrowLeft size={15} /> Back to site
      </Link>

      <div className="relative w-full max-w-sm">
        <div className="text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-white/10 bg-white/[0.06]">
            <ShieldCheck size={22} className="text-flow-cyan" />
          </span>
          <h1 className="mt-5 font-display text-2xl font-bold">Admin Sign In</h1>
        </div>

        <form onSubmit={submit} className="glass mt-8 space-y-4 rounded-2xl p-6 sm:p-7">
          <div>
            <label htmlFor="admin-email" className="mb-1.5 block text-xs font-medium text-white/60">
              Email
            </label>
            <input
              id="admin-email"
              name="email"
              type="email"
              value={form.email}
              onChange={onChange}
              required
              autoComplete="email"
              placeholder="admin@flowcreatorai.site"
              className="field"
            />
          </div>
          <div>
            <label htmlFor="admin-password" className="mb-1.5 block text-xs font-medium text-white/60">
              Password
            </label>
            <input
              id="admin-password"
              name="password"
              type="password"
              value={form.password}
              onChange={onChange}
              required
              autoComplete="current-password"
              placeholder="••••••••"
              className="field"
            />
          </div>
          <button type="submit" disabled={busy} className="btn-gradient w-full !py-3">
            {busy && <Loader2 size={16} className="animate-spin" />}
            Sign in
          </button>

          <p className="pt-1 text-center text-xs text-white/40">
            Not an admin?{' '}
            <Link to="/login" className="text-flow-violet transition hover:text-flow-cyan">
              User sign in
            </Link>
          </p>
        </form>

        <p className="mt-6 rounded-xl border border-white/8 bg-white/[0.03] p-3.5 text-center text-xs leading-relaxed text-white/45">
          Demo admin — <span className="text-white/70">admin@flowcreatorai.site</span> /{' '}
          <span className="text-white/70">admin1234</span>
        </p>
      </div>
    </div>
  );
}
