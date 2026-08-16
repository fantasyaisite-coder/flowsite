import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, LogOut, Users, Coins, Video, Loader2, Search, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import { api } from '../lib/api.js';

export default function AdminPanel() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [users, setUsers] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');

  const load = () =>
    api('/api/admin/users')
      .then((d) => {
        setUsers(d.users);
        setSummary(d.summary);
      })
      .catch((e) => toast(e.message, 'error'))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updatePlan = async (id, plan) => {
    try {
      await api(`/api/admin/users/${id}`, { method: 'PATCH', body: { plan } });
      toast('Plan updated', 'success');
      load();
    } catch (e) {
      toast(e.message, 'error');
    }
  };

  const remove = async (id) => {
    try {
      await api(`/api/admin/users/${id}`, { method: 'DELETE' });
      toast('User removed', 'success');
      load();
    } catch (e) {
      toast(e.message, 'error');
    }
  };

  const filtered = users.filter(
    (u) =>
      u.email.toLowerCase().includes(q.toLowerCase()) || (u.name || '').toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-ink-950">
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-ink-950/85 backdrop-blur-xl">
        <div className="container-x flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/[0.06]">
              <ShieldCheck size={18} className="text-flow-cyan" />
            </span>
            <span className="font-display text-lg font-bold">Flow Admin</span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-white/55 sm:block">{user?.email}</span>
            <button onClick={logout} className="btn-ghost !px-4 !py-2 !text-[13px]">
              <LogOut size={15} /> Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="container-x py-10">
        <h1 className="font-display text-2xl font-bold sm:text-3xl">Admin panel</h1>
        <p className="mt-1.5 text-sm text-white/50">Manage members, plans and credit allocation.</p>

        {loading ? (
          <div className="mt-16 grid place-items-center">
            <Loader2 className="animate-spin text-flow-violet" />
          </div>
        ) : (
          <>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {[
                { icon: Users, label: 'Total members', value: summary?.totalUsers ?? 0, accent: 'bg-flow-violet/18 text-flow-violet' },
                { icon: Coins, label: 'Credits allocated', value: (summary?.totalCredits ?? 0).toLocaleString(), accent: 'bg-flow-cyan/18 text-flow-cyan' },
                { icon: Video, label: 'Videos this month', value: (summary?.totalVideos ?? 0).toLocaleString(), accent: 'bg-flow-pink/18 text-flow-pink' },
              ].map((s) => (
                <div key={s.label} className="card p-5">
                  <span className={`grid h-10 w-10 place-items-center rounded-xl ${s.accent}`}>
                    <s.icon size={18} />
                  </span>
                  <div className="mt-4 font-display text-2xl font-bold">{s.value}</div>
                  <div className="mt-1 text-xs uppercase tracking-wider text-white/45">{s.label}</div>
                </div>
              ))}
            </div>

            <div className="card mt-6 overflow-hidden">
              <div className="flex items-center gap-3 border-b border-white/[0.07] p-4">
                <Search size={16} className="text-white/35" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search members…"
                  className="w-full bg-transparent text-sm outline-none placeholder:text-white/30"
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-sm">
                  <thead className="text-xs uppercase tracking-wider text-white/40">
                    <tr className="border-b border-white/[0.07]">
                      <th className="px-4 py-3 font-medium">Member</th>
                      <th className="px-4 py-3 font-medium">Plan</th>
                      <th className="px-4 py-3 font-medium">Credits</th>
                      <th className="px-4 py-3 font-medium">Joined</th>
                      <th className="px-4 py-3" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05]">
                    {filtered.map((u) => (
                      <tr key={u.id} className="transition hover:bg-white/[0.025]">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-flow-violet to-flow-cyan text-[11px] font-bold">
                              {(u.name || u.email).slice(0, 2).toUpperCase()}
                            </span>
                            <div className="min-w-0">
                              <div className="truncate font-medium text-white/90">{u.name || '—'}</div>
                              <div className="truncate text-xs text-white/45">{u.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={u.plan}
                            onChange={(e) => updatePlan(u.id, e.target.value)}
                            disabled={u.role === 'admin'}
                            className="rounded-lg border border-white/10 bg-black/40 px-2.5 py-1.5 text-xs outline-none disabled:opacity-40"
                          >
                            {['Pro', 'Ultra', 'Unlimited'].map((p) => (
                              <option key={p} value={p}>
                                {p}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3 text-white/70">{u.credits.toLocaleString()}</td>
                        <td className="px-4 py-3 text-white/50">{u.joined}</td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => remove(u.id)}
                            disabled={u.role === 'admin'}
                            className="rounded-lg p-2 text-white/35 transition hover:bg-rose-500/10 hover:text-rose-400 disabled:pointer-events-none disabled:opacity-25"
                            aria-label={`Remove ${u.email}`}
                          >
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {filtered.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-4 py-10 text-center text-white/40">
                          No members found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
