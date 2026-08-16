import { Quote } from 'lucide-react';
import { testimonials } from '../data/site.js';
import Reveal from './Reveal.jsx';

function Card({ t }) {
  return (
    <figure className="card mx-2.5 flex w-[330px] shrink-0 flex-col p-6 sm:w-[380px]">
      <Quote size={20} className="text-flow-violet/70" />
      <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-white/70">“{t.quote}”</blockquote>
      <figcaption className="mt-6 flex items-center gap-3 border-t border-white/8 pt-5">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-flow-violet to-flow-cyan text-xs font-bold text-white">
          {t.initials}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold">{t.name}</span>
          <span className="block text-xs text-white/45">{t.plan}</span>
        </span>
      </figcaption>
    </figure>
  );
}

export default function Testimonials() {
  const loop = [...testimonials, ...testimonials];

  return (
    <section id="reviews" className="relative overflow-hidden py-24 sm:py-32">
      <div className="container-x">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="h-section">Loved by Creators</h2>
          <p className="mt-3 muted">Join thousands of creators generating stunning AI content daily</p>
        </Reveal>
      </div>

      <div className="mask-fade-x mt-14 space-y-5">
        <div className="group flex w-max animate-marquee [animation-duration:52s] hover:[animation-play-state:paused]">
          {loop.map((t, i) => (
            <Card key={`a-${i}`} t={t} />
          ))}
        </div>
        <div
          className="flex w-max animate-marquee [animation-direction:reverse] [animation-duration:64s] hover:[animation-play-state:paused]"
        >
          {[...loop].reverse().map((t, i) => (
            <Card key={`b-${i}`} t={t} />
          ))}
        </div>
      </div>
    </section>
  );
}
