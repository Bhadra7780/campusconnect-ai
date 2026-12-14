import { NavLink } from 'react-router-dom';
import { Home, Briefcase, Map, LayoutDashboard } from 'lucide-react';

const MOBILE_TABS = [
  { label: 'Home', to: '/home', icon: Home, end: true },
  { label: 'Jobs', to: '/opportunities', icon: Briefcase },
  { label: 'AI Plan', to: '/ai-career', icon: Map },
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
];

export default function MobileBottomNav() {
  return (
    <nav
      aria-label="Mobile quick navigation"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-md lg:hidden print:hidden"
    >
      <div className="grid grid-cols-4">
        {MOBILE_TABS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-semibold transition ${
                  isActive
                    ? 'text-electric-600'
                    : 'text-slate-500 hover:text-navy-900'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
