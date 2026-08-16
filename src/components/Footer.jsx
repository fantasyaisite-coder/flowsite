import { Link } from 'react-router-dom';
import { Waves, Youtube, Send, Facebook, Mail } from 'lucide-react';
import { brand, footerLinks } from '../data/site.js';

export default function Footer() {
  const socials = [
    { icon: Youtube, href: brand.youtube, label: 'YouTube' },
    { icon: Send, href: brand.telegram, label: 'Telegram' },
    { icon: Facebook, href: brand.facebook, label: 'Facebook' },
    { icon: Mail, href: `mailto:${brand.email}`, label: 'Email' },
  ];

  return (
    <footer className="border-t border-white/[0.07] bg-ink-950 pb-10 pt-16">
      <div className="container-x">
        <div className="grid gap-10 md:grid-cols-[1.6fr_repeat(3,1fr)]">
          <div>
            <Link to="/" className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-flow-violet via-flow-indigo to-flow-cyan">
                <Waves size={18} />
              </span>
              <span className="font-display text-lg font-bold">Flow</span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/50">
              {brand.tagline}. Managed access to Google Flow's AI video generation.
            </p>
            <div className="mt-6 flex gap-2.5">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 bg-white/[0.04] text-white/60 transition hover:border-white/25 hover:bg-white/10 hover:text-white"
                >
                  <s.icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {footerLinks.map((group) => (
            <div key={group.title}>
              <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/40">{group.title}</h4>
              <ul className="mt-4 space-y-2.5">
                {group.links.map((l) => (
                  <li key={l.label}>
                    {l.href.startsWith('/') ? (
                      <Link to={l.href} className="text-sm text-white/60 transition hover:text-white">
                        {l.label}
                      </Link>
                    ) : (
                      <a href={l.href} className="text-sm text-white/60 transition hover:text-white">
                        {l.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/[0.07] pt-7 sm:flex-row">
          <p className="text-xs text-white/40">
            © {new Date().getFullYear()} Flow. All rights reserved.
          </p>
          <p className="text-xs text-white/30">
            Flow is an independent reseller portal and is not affiliated with Google LLC.
          </p>
        </div>
      </div>
    </footer>
  );
}
