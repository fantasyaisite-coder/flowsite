import { useState } from 'react';
import { ChevronLeft, ChevronRight, Play } from 'lucide-react';
import { showcase } from '../data/site.js';
import Reveal from './Reveal.jsx';

export default function Showcase() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(null);

  const go = (dir) => {
    setPlaying(null);
    setIndex((i) => (i + dir + showcase.length) % showcase.length);
  };

  const active = showcase[index];

  return (
    <section id="showcase" className="relative py-24 sm:py-32">
      <div className="container-x">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="h-section">Made with Flow</h2>
          <p className="mt-3 muted">See what creators are building with AI video generation</p>
        </Reveal>

        <Reveal delay={0.1} className="relative mx-auto mt-12 max-w-4xl">
          <div className="group relative aspect-video overflow-hidden rounded-2xl border border-white/10 bg-ink-850 shadow-[0_40px_120px_-40px_rgba(124,92,255,.5)]">
            {playing === active.id ? (
              <iframe
                className="h-full w-full"
                src={`https://www.youtube.com/embed/${active.id}?autoplay=1&rel=0`}
                title={active.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <button
                type="button"
                onClick={() => setPlaying(active.id)}
                className="absolute inset-0 h-full w-full"
                aria-label={`Play ${active.title}`}
              >
                <img
                  src={`https://img.youtube.com/vi/${active.id}/maxresdefault.jpg`}
                  alt={active.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                  onError={(e) => {
                    e.currentTarget.src = `https://img.youtube.com/vi/${active.id}/hqdefault.jpg`;
                  }}
                />
                <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                <span className="absolute left-1/2 top-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-black shadow-2xl transition duration-300 group-hover:scale-110">
                  <Play size={22} className="ml-1" fill="currentColor" />
                </span>
                <span className="absolute inset-x-0 bottom-0 p-5 text-left sm:p-6">
                  <span className="block font-display text-base font-semibold sm:text-lg">{active.title}</span>
                </span>
              </button>
            )}
          </div>

          {showcase.length > 1 && (
            <>
              <button
                onClick={() => go(-1)}
                aria-label="Previous slide"
                className="absolute -left-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/12 bg-ink-900/90 backdrop-blur transition hover:border-white/30 hover:bg-ink-800 sm:-left-6"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                onClick={() => go(1)}
                aria-label="Next slide"
                className="absolute -right-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/12 bg-ink-900/90 backdrop-blur transition hover:border-white/30 hover:bg-ink-800 sm:-right-6"
              >
                <ChevronRight size={18} />
              </button>
            </>
          )}

          <div className="mt-6 flex items-center justify-center gap-2">
            {showcase.map((s, i) => (
              <button
                key={s.id}
                onClick={() => {
                  setPlaying(null);
                  setIndex(i);
                }}
                aria-label={`Go to slide ${i + 1}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === index ? 'w-8 bg-flow-violet' : 'w-2.5 bg-white/20 hover:bg-white/40'
                }`}
              />
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
