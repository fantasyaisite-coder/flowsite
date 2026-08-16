import { ArrowRight } from 'lucide-react';
import { brand } from '../data/site.js';
import Reveal from './Reveal.jsx';

export default function CTA() {
  return (
    <section className="relative py-24 sm:py-32">
      <div className="container-x">
        <Reveal className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-flow-violet/18 via-ink-900 to-flow-cyan/10 px-6 py-16 text-center sm:px-12 sm:py-20">
          <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 animate-glow rounded-full bg-flow-violet/25 blur-[100px]" />
          <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 animate-glow rounded-full bg-flow-cyan/20 blur-[100px]" />

          <h2 className="relative mx-auto max-w-2xl font-display text-3xl font-bold tracking-tight sm:text-[2.6rem] sm:leading-[1.1]">
            Ready to ride the <span className="text-gradient">next wave</span> of storytelling?
          </h2>
          <p className="relative mx-auto mt-4 max-w-xl text-white/60">
            Join thousands of creators generating cinematic AI video and photoreal imagery every day.
          </p>
          <div className="relative mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a href={brand.resellerUrl} target="_blank" rel="noopener noreferrer" className="btn-primary group w-full sm:w-auto">
              Contact your reseller
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </a>
            <a href="#pricing" className="btn-ghost w-full sm:w-auto">
              Compare plans
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
