import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, ArrowRight, LogOut, LayoutDashboard, Search } from 'lucide-react';
import BrandLogo from './BrandLogo';
import Button from './Button';
import CommandPalette from './CommandPalette';
import { useAuth } from '../context/AuthContext';

const NAV_LINKS = [
  { label: 'Home', to: '/home' },
  { label: 'Features', to: '/features' },
  { label: 'Opportunities', to: '/opportunities' },
  { label: 'AI Career', to: '/ai-career' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const location = useLocation();
  const { isAuthenticated, signOut } = useAuth();

  // Close mobile menu when navigating
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // Close mobile menu on Escape key and open Quick Jump on Ctrl+K / Cmd+K
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <>
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md print:hidden">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <BrandLogo theme="light" />

        {/* Desktop Navigation */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-electric-50 text-electric-600 font-semibold'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-2.5 lg:flex">
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            aria-label="Open quick jump search"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-100 hover:text-navy-900 cursor-pointer"
          >
            <Search className="h-3.5 w-3.5 text-slate-400" />
            <span>Quick Jump</span>
            <kbd className="rounded bg-white px-1.5 py-0.5 font-sans text-[10px] font-semibold text-slate-500 ring-1 ring-slate-200">
              Ctrl K
            </kbd>
          </button>

          {isAuthenticated ? (
            <>
              <Button variant="primary" size="sm" to="/dashboard">
                <LayoutDashboard className="h-3.5 w-3.5" />
                Dashboard
              </Button>
              <Button variant="outline" size="sm" onClick={signOut}>
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </Button>
            </>
          ) : (
            <>
              <Link
                to="/dashboard"
                className="rounded-lg px-2.5 py-2 text-sm font-medium text-slate-600 transition hover:text-navy-900"
              >
                Dashboard
              </Link>
              <Button variant="primary" size="sm" to="/auth?mode=register">
                Register
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
              <Button variant="outline" size="sm" to="/auth?mode=login">
                Log in
              </Button>
            </>
          )}
        </div>

        {/* Mobile Actions & Menu Button */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            aria-label="Quick search"
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100 hover:text-navy-900"
          >
            <Search className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-navy-900 transition hover:bg-slate-100"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="border-t border-slate-200 bg-white px-4 pb-6 pt-3 shadow-lg lg:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-electric-50 text-electric-600 font-semibold'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                `rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-electric-50 text-electric-600 font-semibold'
                    : 'text-slate-700 hover:bg-slate-100'
                }`
              }
            >
              Student Dashboard
            </NavLink>
          </nav>

          {isAuthenticated ? (
            <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-4">
              <Button variant="primary" size="md" to="/dashboard">
                Dashboard
              </Button>
              <Button variant="outline" size="md" onClick={signOut}>
                Sign Out
              </Button>
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-4">
              <Button variant="primary" size="md" to="/auth?mode=register">
                Register
              </Button>
              <Button variant="outline" size="md" to="/auth?mode=login">
                Log in
              </Button>
            </div>
          )}
        </div>
      )}
    </header>
    <CommandPalette isOpen={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </>
  );
}
