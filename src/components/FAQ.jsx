import { useState } from 'react';
import { Plus } from 'lucide-react';
import { faqs } from '../data/site.js';
import Reveal from './Reveal.jsx';

export default function FAQ() {
  const [open, setOpen] = useState(0);

  return (
    <section id="faq" className="relative border-t border-white/[0.07] py-24 sm:py-32">
      <div className="container-x">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="h-section">Frequently Asked Questions</h2>
        </Reveal>

        <div className="mx-auto mt-12 max-w-3xl space-y-3">
          {faqs.map((item, i) => {
            const isOpen = open === i;
            return (
              <Reveal key={item.q} delay={i * 0.05}>
                <div
                  className={`overflow-hidden rounded-2xl border transition duration-300 ${
                    isOpen ? 'border-flow-violet/35 bg-white/[0.05]' : 'border-white/10 bg-white/[0.025] hover:border-white/20'
                  }`}
                >
                  <button
                    onClick={() => setOpen(isOpen ? -1 : i)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left sm:px-6"
                  >
                    <span className="text-[15px] font-medium text-white/90">{item.q}</span>
                    <Plus
                      size={18}
                      className={`shrink-0 text-white/45 transition-transform duration-300 ${isOpen ? 'rotate-45 text-flow-violet' : ''}`}
                    />
                  </button>
                  <div
                    className={`grid transition-all duration-400 ease-out ${
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="px-5 pb-5 text-sm leading-relaxed text-white/60 sm:px-6">{item.a}</p>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
