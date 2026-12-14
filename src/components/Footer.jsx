import { Link } from 'react-router-dom';
import { Mail, Globe, ShieldCheck } from 'lucide-react';
import BrandLogo from './BrandLogo';

const FOOTER_COLUMNS = [
  {
    title: 'Platform',
    links: [
      { label: 'Features Overview', to: '/features' },
      { label: 'AI Career Roadmap', to: '/ai-career' },
      { label: 'Opportunities Finder', to: '/opportunities' },
      { label: 'Student Dashboard', to: '/dashboard' },
    ],
  },
  {
    title: 'Startup',
    links: [
      { label: 'About CampusConnect AI', to: '/about' },
      { label: 'Contact & Support', to: '/contact' },
      { label: 'Register Free', to: '/auth?mode=register' },
      { label: 'Student Login', to: '/auth?mode=login' },
    ],
  },
  {
    title: 'Built With Trust',
    links: [
      { label: 'FAQ', to: '/home#faq' },
      { label: 'How It Works', to: '/home#how-it-works' },
      { label: 'AI Preview', to: '/home#ai-preview' },
      { label: 'Privacy Policy', to: '/privacy' },
      { label: 'Terms of Use', to: '/terms' },
    ],
  },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-navy-800 bg-navy-950 text-slate-300 print:hidden">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <BrandLogo theme="dark" size="lg" />
            <p className="mt-4 text-sm font-semibold text-electric-400">
              Connect. Learn. Build. Get Hired.
            </p>
            <p className="mt-2.5 max-w-sm text-sm leading-relaxed text-slate-400">
              An AI-powered career launchpad built for engineering students, college learners, and
              freshers—starting in India and scaling worldwide.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Globe className="h-3.5 w-3.5 text-electric-400" />
                India First · Global Vision
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-electric-400" />
                Privacy-First Architecture
              </span>
            </div>
          </div>

          {/* Navigation Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title}>
                <h3 className="font-display text-xs font-bold uppercase tracking-wider text-white">
                  {col.title}
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((item) => (
                    <li key={item.label}>
                      <Link
                        to={item.to}
                        className="text-sm text-slate-400 transition hover:text-white"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>© {year} CampusConnect AI. Early-stage startup build — preview mode active.</p>
          <a
            href="mailto:hello@campusconnectai.in"
            className="inline-flex items-center gap-1.5 text-slate-300 transition hover:text-electric-400"
          >
            <Mail className="h-3.5 w-3.5" />
            hello@campusconnectai.in
          </a>
        </div>
      </div>
    </footer>
  );
}
