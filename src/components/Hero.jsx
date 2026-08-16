import { useMemo } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';

import l1 from '../assets/collage/landscape_1.jpg';
import l2 from '../assets/collage/landscape_2.jpg';
import l3 from '../assets/collage/landscape_3.jpg';
import l4 from '../assets/collage/landscape_4.jpg';
import p1 from '../assets/collage/portrait_1.jpg';
import p2 from '../assets/collage/portrait_2.jpg';
import p3 from '../assets/collage/portrait_3.jpg';
import s1 from '../assets/collage/square_1.jpg';
import s2 from '../assets/collage/square_2.jpg';
import s3 from '../assets/collage/square_3.jpg';

const POOL = [l1, s2, l4, p2, l3, p1, l2, s3, s1, p3];

// Seven columns of drifting artwork, alternating direction — the signature
// hero treatment of the original site.
const COLUMNS = [
  { dir: 'up', duration: 58, offset: 0, items: [l1, s2, l4, p2, l3] },
  { dir: 'down', duration: 72, offset: -20, items: [p1, l2, s3, l4, s1] },
  { dir: 'up', duration: 64, offset: -8, items: [l2, s1, l3, p3, l1] },
  { dir: 'down', duration: 80, offset: -30, items: [l3, s3, p1, l4, s2] },
  { dir: 'up', duration: 68, offset: -14, items: [l4, p2, s1, l1, p3] },
  { dir: 'down', duration: 76, offset: -5, items: [s2, l2, p1, s3, l3] },
  { dir: 'up', duration: 62, offset: -25, items: [l1, p3, s1, l4, p2] },
];

function Column({ dir, duration, offset, items, index }) {
  // Duplicate the list so the translate(-50%) loop is seamless.
  const loop = useMemo(() => [...items, ...items], [items]);

  return (
    <div className="relative h-full overflow-hidden">
      <div
        className="flex flex-col gap-3 will-change-transform"
        style={{
          animation: `${dir === 'up' ? 'flow-col-up' : 'flow-col-down'} ${duration}s linear infinite`,
          transform: `translateY(${offset}%)`,
        }}
      >
        {loop.map((src, i) => (
          <div
            key={`${index}-${i}`}
            className="overflow-hidden rounded-xl border border-white/[0.07] bg-ink-800 shadow-[0_18px_50px_-24px_rgba(0,0,0,.9)]"
          >
            <img
              src={src}
              alt=""
              aria-hidden="true"
              loading={i < 2 ? 'eager' : 'lazy'}
              decoding="async"
              className="h-full w-full object-cover"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Hero() {
  return (
    <section className="relative isolate min-h-[100svh] overflow-hidden pt-16">
      {/* Drifting collage backdrop */}
      <div className="absolute inset-0 -z-20">
        <div className="mask-fade-y grid h-[135%] -translate-y-[8%] grid-cols-3 gap-3 px-3 opacity-[0.55] sm:grid-cols-4 lg:grid-cols-7">
          {COLUMNS.map((col, i) => (
            <div key={i} className={i > 2 ? (i > 3 ? 'hidden lg:block' : 'hidden sm:block') : ''}>
              <Column {...col} index={i} />
            </div>
          ))}
        </div>
      </div>

      {/* Vignette + glow */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(120%_85%_at_50%_45%,rgba(5,5,7,.35)_0%,rgba(5,5,7,.86)_46%,#050507_78%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-56 bg-gradient-to-t from-ink-950 to-transparent" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[520px] w-[820px] -translate-x-1/2 -translate-y-1/2 animate-glow rounded-full bg-flow-violet/18 blur-[130px]" />

      {/* Content */}
      <div className="container-x relative flex min-h-[calc(100svh-4rem)] flex-col items-center justify-center py-24 text-center">
        <div className="animate-fade-up">
          <span className="eyebrow">
            <Sparkles size={13} className="text-flow-cyan" />
            Powered by Google Flow AI
          </span>
        </div>

        <h1
          className="mt-7 animate-fade-up font-display text-[clamp(3.4rem,15vw,11rem)] font-extrabold leading-[0.86] tracking-[-0.045em]"
          style={{ animationDelay: '.08s' }}
        >
          <span className="text-gradient">Flow</span>
        </h1>

        <p
          className="mt-6 max-w-xl animate-fade-up text-balance text-base text-white/65 sm:text-lg"
          style={{ animationDelay: '.16s' }}
        >
          Where the next wave of storytelling happens
        </p>

        <div
          className="mt-9 flex animate-fade-up flex-col items-center gap-3 sm:flex-row"
          style={{ animationDelay: '.24s' }}
        >
          <a href="#pricing" className="btn-primary group w-full sm:w-auto">
            Create with Flow
            <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
          </a>
          <a href="#showcase" className="btn-ghost w-full sm:w-auto">
            Watch tutorials
          </a>
        </div>

        <div
          className="mt-14 flex animate-fade-up flex-wrap items-center justify-center gap-x-7 gap-y-3 text-xs text-white/40"
          style={{ animationDelay: '.32s' }}
        >
          {['Veo 3.1', 'Imagen 4', 'Nano Banana', 'Nano Banana 2 Pro'].map((m) => (
            <span key={m} className="flex items-center gap-2">
              <span className="h-1 w-1 rounded-full bg-flow-violet" />
              {m}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
