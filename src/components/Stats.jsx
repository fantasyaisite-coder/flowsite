import { useEffect, useRef, useState } from 'react';
import { stats, marqueeItems } from '../data/site.js';

function useCountUp(target, decimals = 0, duration = 1800) {
  const ref = useRef(null);
  const [value, setValue] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setValue(target);
      return;
    }

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || started.current) return;
        started.current = true;

        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduce) {
          setValue(target);
          return;
        }

        const start = performance.now();
        const tick = (now) => {
          const p = Math.min((now - start) / duration, 1);
          // easeOutExpo
          const eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
          setValue(Number((target * eased).toFixed(decimals)));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.4 }
    );

    obs.observe(el);
    return () => obs.disconnect();
  }, [target, decimals, duration]);

  return [ref, value];
}

function Stat({ value, suffix, label, decimals = 0 }) {
  const [ref, current] = useCountUp(value, decimals);
  return (
    <div ref={ref} className="text-center">
      <div className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-[3.4rem]">
        <span className="text-gradient">
          {decimals ? current.toFixed(decimals) : Math.round(current).toLocaleString()}
        </span>
        <span className="text-gradient">{suffix}</span>
      </div>
      <div className="mt-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/45">{label}</div>
    </div>
  );
}

export default function Stats() {
  const loop = [...marqueeItems, ...marqueeItems, ...marqueeItems, ...marqueeItems];

  return (
    <section className="relative border-y border-white/[0.07] bg-ink-900/40 py-20">
      <div className="container-x">
        <div className="grid grid-cols-2 gap-y-12 lg:grid-cols-4">
          {stats.map((s) => (
            <Stat key={s.label} {...s} />
          ))}
        </div>

        <div className="mt-16">
          <p className="text-center text-[11px] font-semibold uppercase tracking-[0.25em] text-white/35">
            Powered by
          </p>
          <div className="mask-fade-x mt-6 overflow-hidden">
            <div className="flex w-max animate-marquee items-center gap-10 sm:gap-14">
              {loop.map((item, i) => (
                <span
                  key={i}
                  className="whitespace-nowrap font-display text-xl font-semibold text-white/25 transition hover:text-white/70 sm:text-2xl"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
