import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, Waves } from 'lucide-react';
import { nav } from '../data/site.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled ? 'border-b border-white/10 bg-ink-950/80 backdrop-blur-xl' : 'border-b border-transparent'
      }`}
    >
      <nav className="container-x flex h-16 items-center justify-between sm:h-[70px]">
        <Link to="/" className="group flex items-center gap-2.5" onClick={() => setOpen(false)}>
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-flow-violet via-flow-indigo to-flow-cyan shadow-[0_0_24px_-4px_rgba(124,92,255,.8)]">
            <Waves size={18} className="text-white" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight">Flow</span>
        </Link>

        <ul className="hidden items-center gap-1 lg:flex">
          {nav.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                className="rounded-full px-3.5 py-2 text-sm text-white/60 transition hover:bg-white/5 hover:text-white"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-3 lg:flex">
          {user ? (
            <Link to={user.role === 'admin' ? '/admin/panel' : '/dashboard'} className="btn-gradient !py-2.5 !text-[13px]">
              {user.role === 'admin' ? 'Admin panel' : 'Dashboard'}
            </Link>
          ) : (
            <>
              <Link to="/login" className="rounded-full px-4 py-2 text-sm text-white/70 transition hover:text-white">
                Sign in
              </Link>
              <a href="#pricing" className="btn-gradient !py-2.5 !text-[13px]">
                Create with Flow
              </a>
            </>
          )}
        </div>

        <button
          className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </nav>

      {/* Mobile drawer */}
      <div
        className={`overflow-hidden border-t border-white/10 bg-ink-950/97 backdrop-blur-2xl transition-[max-height,opacity] duration-400 lg:hidden ${
          open ? 'max-h-[520px] opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="container-x flex flex-col gap-1 py-5">
          {nav.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="rounded-xl px-3 py-3 text-[15px] text-white/75 transition hover:bg-white/5 hover:text-white"
            >
              {item.label}
            </a>
          ))}
          <div className="mt-3 flex flex-col gap-2.5">
            {user ? (
              <Link
                to={user.role === 'admin' ? '/admin/panel' : '/dashboard'}
                onClick={() => setOpen(false)}
                className="btn-gradient w-full"
              >
                {user.role === 'admin' ? 'Admin panel' : 'Dashboard'}
              </Link>
            ) : (
              <>
                <Link to="/login" onClick={() => setOpen(false)} className="btn-ghost w-full">
                  Sign in
                </Link>
                <a href="#pricing" onClick={() => setOpen(false)} className="btn-gradient w-full">
                  Create with Flow
                </a>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
