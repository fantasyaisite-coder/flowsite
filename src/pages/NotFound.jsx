import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden bg-ink-950 px-5 text-center">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-96 w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-flow-violet/15 blur-[130px]" />
      <div className="relative">
        <h1 className="font-display text-7xl font-extrabold tracking-tight sm:text-8xl">
          <span className="text-gradient">404</span>
        </h1>
        <p className="mt-4 text-white/60">This page doesn't exist.</p>
        <Link to="/" className="btn-gradient mt-8">
          Go home
        </Link>
      </div>
    </div>
  );
}
