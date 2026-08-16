import { Video, ImageIcon, Zap, Crown } from 'lucide-react';
import { models } from '../data/site.js';
import Reveal from './Reveal.jsx';

const ICONS = [Video, ImageIcon, Zap, Crown];

export default function Models() {
  return (
    <section id="models" className="relative py-24 sm:py-32">
      <div className="pointer-events-none absolute left-1/4 top-24 -z-10 h-72 w-72 rounded-full bg-flow-indigo/12 blur-[120px]" />
      <div className="container-x">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="h-section">Powered by Next-Gen AI Models</h2>
          <p className="mt-3 muted">Access the most advanced generative AI models available</p>
        </Reveal>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {models.map((model, i) => {
            const Icon = ICONS[i % ICONS.length];
            return (
              <Reveal key={model.name} delay={i * 0.08}>
                <article className="card card-hover group relative h-full overflow-hidden p-6">
                  <div
                    className={`pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-gradient-to-br ${model.accent} opacity-25 blur-2xl transition duration-500 group-hover:opacity-60`}
                  />
                  <span className="relative grid h-11 w-11 place-items-center rounded-xl border border-white/10 bg-white/[0.06]">
                    <Icon size={19} className="text-white/85" />
                  </span>
                  <h3 className="relative mt-5 font-display text-lg font-semibold">{model.name}</h3>
                  <p className="relative mt-2.5 text-sm leading-relaxed text-white/55">{model.description}</p>
                  <span className="relative mt-5 inline-flex rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-[11px] font-medium uppercase tracking-wider text-white/60">
                    {model.tag}
                  </span>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
