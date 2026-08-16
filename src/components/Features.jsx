import { Video, Image as ImageIcon, Coins, ShieldCheck, Chrome, Headphones } from 'lucide-react';
import { features } from '../data/site.js';
import Reveal from './Reveal.jsx';

const ICONS = { Video, Image: ImageIcon, Coins, ShieldCheck, Chrome, Headphones };

export default function Features() {
  return (
    <section id="features" className="relative border-y border-white/[0.07] bg-ink-900/30 py-24 sm:py-32">
      <div className="container-x">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="h-section">Everything You Need to Create</h2>
          <p className="mt-3 muted">Professional AI tools built for creators who demand the best</p>
        </Reveal>

        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => {
            const Icon = ICONS[f.icon] ?? Video;
            return (
              <Reveal key={f.title} delay={(i % 3) * 0.08}>
                <article className="card card-hover group h-full p-6 sm:p-7">
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-flow-violet/25 to-flow-cyan/15 ring-1 ring-inset ring-white/10 transition duration-300 group-hover:from-flow-violet/40 group-hover:to-flow-cyan/25">
                    <Icon size={20} className="text-white" />
                  </span>
                  <h3 className="mt-5 font-display text-lg font-semibold">{f.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-white/55">{f.description}</p>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
