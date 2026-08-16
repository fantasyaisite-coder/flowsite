import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Waves,
  LogOut,
  Coins,
  Video,
  Image as ImageIcon,
  Clock,
  TrendingUp,
  Copy,
  ExternalLink,
  Loader2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import { api } from '../lib/api.js';

function StatCard({ icon: Icon, label, value, sub, accent }) {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between">
        <span className={`grid h-10 w-10 place-items-center rounded-xl ${accent}`}>
          <Icon size={18} />
        </span>
        {sub && <span className="text-[11px] text-white/40">{sub}</span>}
      </div>
      <div className="mt-4 font-display text-2xl font-bold">{value}</div>
      <div className="mt-1 text-xs uppercase tracking-wider text-white/45">{label}</div>
    </div>
  );
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api('/api/dashboard')
      .then(setData)
      .catch((e) => toast(e.message, 'error'))
      .finally(() => setLoading(false));
  }, [toast]);

  const pct = data ? Math.min(100, Math.round((data.creditsUsed / data.creditsTotal) * 100)) : 0;

  return (
    <div className="min-h-screen bg-ink-950">
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-ink-950/85 backdrop-blur-xl">
        <div className="container-x flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-flow-violet via-flow-indigo to-flow-cyan">
              <Waves size={18} />
            </span>
            <span className="font-display text-lg font-bold">Flow</span>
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
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold sm:text-3xl">
              Welcome back, {user?.name?.split(' ')[0] || 'creator'}
            </h1>
            <p className="mt-1.5 text-sm text-white/50">Here's your Flow account overview.</p>
          </div>
          <span className="rounded-full border border-flow-violet/40 bg-flow-violet/12 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-flow-violet">
            {user?.plan || 'Pro'} plan
          </span>
        </div>

        {loading ? (
          <div className="mt-16 grid place-items-center">
            <Loader2 className="animate-spin text-flow-violet" />
          </div>
        ) : (
          data && (
            <>
              <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                  icon={Coins}
                  label="Credits left"
                  value={(data.creditsTotal - data.creditsUsed).toLocaleString()}
                  sub={`of ${data.creditsTotal.toLocaleString()}`}
                  accent="bg-flow-violet/18 text-flow-violet"
                />
                <StatCard
                  icon={Video}
                  label="Videos generated"
                  value={data.videos.toLocaleString()}
                  sub="this month"
                  accent="bg-flow-cyan/18 text-flow-cyan"
                />
                <StatCard
                  icon={ImageIcon}
                  label="Images generated"
                  value={data.images.toLocaleString()}
                  sub="this month"
                  accent="bg-flow-pink/18 text-flow-pink"
                />
                <StatCard
                  icon={Clock}
                  label="Session renews"
                  value={data.sessionRenews}
                  sub="auto-rotate"
                  accent="bg-flow-amber/18 text-flow-amber"
                />
              </div>

              <div className="mt-6 grid gap-6 lg:grid-cols-3">
                <section className="card p-6 lg:col-span-2">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display font-semibold">Credit usage</h2>
                    <span className="text-sm text-white/50">{pct}% used</span>
                  </div>
                  <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-white/8">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-flow-violet to-flow-cyan transition-[width] duration-1000"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="mt-3 text-xs text-white/45">
                    {data.creditsUsed.toLocaleString()} of {data.creditsTotal.toLocaleString()} credits used · resets{' '}
                    {data.resetsOn}
                  </p>

                  <h3 className="mt-8 font-display font-semibold">Recent generations</h3>
                  <div className="mt-4 divide-y divide-white/[0.06]">
                    {data.history.map((h) => (
                      <div key={h.id} className="flex items-center gap-3 py-3">
                        <span
                          className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${
                            h.type === 'video' ? 'bg-flow-cyan/15 text-flow-cyan' : 'bg-flow-pink/15 text-flow-pink'
                          }`}
                        >
                          {h.type === 'video' ? <Video size={16} /> : <ImageIcon size={16} />}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm text-white/85">{h.prompt}</p>
                          <p className="text-xs text-white/40">
                            {h.model} · {h.when}
                          </p>
                        </div>
                        <span className="shrink-0 text-xs font-medium text-white/50">-{h.credits}</span>
                      </div>
                    ))}
                  </div>
                </section>

                <aside className="space-y-6">
                  <section className="card p-6">
                    <h2 className="font-display font-semibold">Flow session</h2>
                    <p className="mt-2 text-xs leading-relaxed text-white/50">
                      Use this token in the Chrome extension to open Google Labs Flow with your managed session.
                    </p>
                    <div className="mt-4 flex items-center gap-2 rounded-xl border border-white/10 bg-black/40 px-3 py-2.5">
                      <code className="flex-1 truncate text-xs text-flow-cyan">{data.sessionToken}</code>
                      <button
                        onClick={() => {
                          navigator.clipboard?.writeText(data.sessionToken);
                          toast('Session token copied', 'success');
                        }}
                        className="text-white/45 transition hover:text-white"
                        aria-label="Copy session token"
                      >
                        <Copy size={15} />
                      </button>
                    </div>
                    <a
                      href="https://labs.google/fx/tools/flow"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-gradient mt-4 w-full !py-2.5 !text-[13px]"
                    >
                      Open Google Flow <ExternalLink size={14} />
                    </a>
                  </section>

                  <section className="card p-6">
                    <h2 className="flex items-center gap-2 font-display font-semibold">
                      <TrendingUp size={16} className="text-flow-violet" /> Need more credits?
                    </h2>
                    <p className="mt-2 text-xs leading-relaxed text-white/50">
                      Upgrade to Ultra or Unlimited any time — your reseller applies the difference instantly.
                    </p>
                    <Link to="/#pricing" className="btn-ghost mt-4 w-full !py-2.5 !text-[13px]">
                      Compare plans
                    </Link>
                  </section>
                </aside>
              </div>
            </>
          )
        )}
      </main>
    </div>
  );
}
