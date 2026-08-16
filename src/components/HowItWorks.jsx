import { UserPlus, Puzzle, Sparkles } from 'lucide-react';
import { steps } from '../data/site.js';
import Reveal from './Reveal.jsx';

const ICONS = { UserPlus, Puzzle, Sparkles };

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="relative border-y border-white/[0.07] bg-ink-900/30 py-24 sm:py-32">
      <div className="pointer-events-none absolute inset-x-0 top-1/2 -z-10 h-64 bg-[radial-gradient(60%_100%_at_50%_50%,rgba(124,92,255,.12),transparent_70%)]" />
      <div className="container-x">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="h-section">How It Works</h2>
          <p className="mt-3 muted">Get started in 3 simple steps</p>
        </Reveal>

        <div className="relative mt-16 grid gap-8 md:grid-cols-3">
          {/* Connector line */}
          <div className="pointer-events-none absolute left-0 right-0 top-[46px] hidden h-px bg-gradient-to-r from-transparent via-white/15 to-transparent md:block" />

          {steps.map((step, i) => {
            const Icon = ICONS[step.icon] ?? Sparkles;
            return (
              <Reveal key={step.number} delay={i * 0.12} className="relative text-center">
                <div className="relative z-10 mx-auto grid h-24 w-24 place-items-center rounded-2xl border border-white/10 bg-ink-850 shadow-[0_20px_60px_-25px_rgba(124,92,255,.8)]">
                  <Icon size={26} className="text-flow-violet" />
                  <span className="absolute -right-2 -top-2 grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-flow-violet to-flow-indigo text-xs font-bold">
                    {step.number}
                  </span>
                </div>
                <h3 className="mt-6 font-display text-lg font-semibold">{step.title}</h3>
                <p className="mx-auto mt-2.5 max-w-xs text-sm leading-relaxed text-white/55">{step.description}</p>
              </Reveal>
            );
          })}
        </div>

        <Reveal delay={0.3} className="mt-14 text-center">
          <span className="eyebrow">Powered by Google Flow AI</span>
        </Reveal>
      </div>
    </section>
  );
}
