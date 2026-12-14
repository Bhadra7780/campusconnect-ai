import { Link } from 'react-router-dom';

export default function BrandLogo({ theme = 'light', to = '/', size = 'md' }) {
  const isDark = theme === 'dark';
  const textSize = size === 'lg' ? 'text-xl' : 'text-lg';

  return (
    <Link
      to={to}
      className="group inline-flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-electric-500 rounded-lg"
      aria-label="CampusConnect AI Home"
    >
      {/* Custom CSS + geometric node logo mark */}
      <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-navy-900 shadow-sm ring-1 ring-electric-500/40 transition-transform duration-200 group-hover:scale-105">
        <span className="h-4 w-4 rounded-full border-[2.5px] border-white border-r-transparent" />
        <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-electric-400 shadow-[0_0_8px_rgba(96,165,250,0.9)]" />
        <span className="absolute bottom-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-electric-500" />
      </span>

      <span className={`font-display font-bold tracking-tight ${textSize} flex items-center gap-1.5`}>
        <span className={isDark ? 'text-white' : 'text-navy-900'}>
          Campus<span className={isDark ? 'text-electric-400' : 'text-electric-600'}>Connect</span>
        </span>
        <span className="rounded-md bg-electric-600 px-1.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-white shadow-xs">
          AI
        </span>
      </span>
    </Link>
  );
}
