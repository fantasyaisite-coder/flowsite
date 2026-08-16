import { Check, Sparkles } from 'lucide-react';
import { plans, brand } from '../data/site.js';
import Reveal from './Reveal.jsx';

export default function Pricing() {
  return (
    <section id="pricing" className="relative py-24 sm:py-32">
      <div className="pointer-events-none absolute left-1/2 top-40 -z-10 h-96 w-[900px] -translate-x-1/2 rounded-full bg-flow-violet/10 blur-[140px]" />
      <div className="container-x">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="h-section">Simple, transparent plans</h2>
          <p className="mt-3 muted">
            Get managed access to Google Flow's AI video generation. Contact your reseller to get started.
          </p>
        </Reveal>

        <div className="mt-14 grid items-start gap-6 lg:grid-cols-3">
          {plans.map((plan, i) => (
            <Reveal key={plan.id} delay={i * 0.1}>
              <article
                className={`relative flex h-full flex-col rounded-2xl border p-7 transition duration-300 sm:p-8 ${
                  plan.featured
                    ? 'border-flow-violet/45 bg-gradient-to-b from-flow-violet/[0.12] to-white/[0.02] shadow-[0_40px_120px_-45px_rgba(124,92,255,.9)] lg:-translate-y-4 lg:scale-[1.03]'
                    : 'border-white/10 bg-white/[0.03] hover:-translate-y-1 hover:border-white/20'
                }`}
              >
                {plan.highlight && (
                  <span
                    className={`absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider ${
                      plan.featured
                        ? 'bg-gradient-to-r from-flow-violet to-flow-indigo text-white'
                        : 'border border-white/15 bg-ink-800 text-white/75'
                    }`}
                  >
                    {plan.highlight}
                  </span>
                )}

                <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-white/40">{plan.badge}</span>
                <h3 className="mt-3 font-display text-2xl font-bold">{plan.name}</h3>
                <p className="mt-1.5 text-sm text-white/50">{plan.price}</p>

                <div className="mt-6 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-white/8 bg-black/25 p-3.5 text-center">
                    <div className="font-display text-xl font-bold text-white">{plan.credits}</div>
                    <div className="mt-0.5 text-[11px] uppercase tracking-wider text-white/40">credits</div>
                  </div>
                  <div className="rounded-xl border border-white/8 bg-black/25 p-3.5 text-center">
                    <div className="font-display text-xl font-bold text-white">{plan.videos}</div>
                    <div className="mt-0.5 text-[11px] uppercase tracking-wider text-white/40">AI videos</div>
                  </div>
                </div>

                <ul className="mt-7 flex-1 space-y-3">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-sm text-white/70">
                      <Check size={15} className="mt-0.5 shrink-0 text-flow-cyan" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>

                <a
                  href={brand.resellerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`mt-8 w-full ${plan.featured ? 'btn-gradient' : 'btn-ghost'}`}
                >
                  {plan.featured && <Sparkles size={15} />}
                  {plan.cta}
                </a>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
