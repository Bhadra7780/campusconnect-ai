import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Home,
  Briefcase,
  Map,
  FileText,
  MessageSquareCode,
  LayoutDashboard,
  User,
  Info,
  Mail,
  LogIn,
  X,
  ArrowRight,
  Bot,
  BarChart3,
  ClipboardCheck,
  Settings,
} from 'lucide-react';

const COMMAND_ITEMS = [
  { label: 'Home Page', hint: 'Landing & overview', to: '/home', icon: Home, group: 'Pages' },
  { label: 'Opportunities Finder', hint: 'Search internships & fresher jobs', to: '/opportunities', icon: Briefcase, group: 'Pages' },
  { label: 'AI Career Mentor', hint: 'Chat with your profile-aware mentor', to: '/dashboard?tab=mentor', icon: Bot, group: 'AI Tools' },
  { label: 'Skill Gap Analyzer', hint: 'Assess role readiness & missing skills', to: '/dashboard?tab=skill-gap', icon: BarChart3, group: 'AI Tools' },
  { label: 'AI Career Roadmap Generator', hint: 'Build your personalized learning plan', to: '/ai-career', icon: Map, group: 'AI Tools' },
  { label: 'Resume Builder & Analyzer', hint: 'Edit, preview & export A4 PDF resume', to: '/dashboard?tab=resume', icon: FileText, group: 'AI Tools' },
  { label: 'AI Interview Preparation', hint: 'Practice technical & HR questions', to: '/dashboard?tab=interview', icon: MessageSquareCode, group: 'AI Tools' },
  { label: 'My Applications Tracker', hint: 'Track 7-stage application statuses', to: '/dashboard?tab=applications', icon: ClipboardCheck, group: 'Workspace' },
  { label: 'Student Dashboard', hint: 'Overview, tasks, deadlines & activity', to: '/dashboard', icon: LayoutDashboard, group: 'Workspace' },
  { label: 'Student Profile Setup', hint: 'College, branch, skills & JSON import', to: '/dashboard?tab=profile', icon: User, group: 'Workspace' },
  { label: 'Settings & Data Export', hint: 'Password reset & workspace backup', to: '/dashboard?tab=settings', icon: Settings, group: 'Workspace' },
  { label: 'Platform Features', hint: 'Stage 1 MVP & Stage 2 roadmap', to: '/features', icon: Info, group: 'Pages' },
  { label: 'About CampusConnect AI', hint: 'Mission, vision & problem we solve', to: '/about', icon: Info, group: 'Pages' },
  { label: 'Contact & Support', hint: 'Send feedback or ask a question', to: '/contact', icon: Mail, group: 'Pages' },
  { label: 'Student Login / Register', hint: 'Sign in or try Demo Mode', to: '/auth?mode=login', icon: LogIn, group: 'Account' },
];

export default function CommandPalette({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const navigate = useNavigate();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COMMAND_ITEMS;
    return COMMAND_ITEMS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, isOpen]);

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      return undefined;
    }

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
        );
      } else if (e.key === 'Enter' && filtered[activeIndex]) {
        e.preventDefault();
        navigate(filtered[activeIndex].to);
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filtered, activeIndex, navigate, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-navy-950/65 px-4 pt-16 backdrop-blur-xs sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label="Quick navigation command palette"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3.5">
          <Search className="h-5 w-5 shrink-0 text-electric-600" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to any page or tool (e.g., Resume, Opportunities, Roadmap)..."
            aria-label="Search pages and tools"
            className="w-full bg-transparent text-sm text-navy-900 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick jump"
            className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-navy-900 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-slate-500">
              No matching pages or tools for “{query}”
            </div>
          ) : (
            <ul role="listbox" className="space-y-1">
              {filtered.map((item, idx) => {
                const Icon = item.icon;
                const isActive = idx === activeIndex;
                return (
                  <li key={item.to}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => {
                        navigate(item.to);
                        onClose();
                      }}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition cursor-pointer ${
                        isActive ? 'bg-electric-50 text-navy-900' : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                            isActive
                              ? 'bg-electric-600 text-white'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-navy-900">
                            {item.label}
                          </p>
                          <p className="truncate text-xs text-slate-500">{item.hint}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="hidden rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500 sm:inline">
                          {item.group}
                        </span>
                        <ArrowRight
                          className={`h-4 w-4 ${
                            isActive ? 'text-electric-600' : 'text-slate-300'
                          }`}
                        />
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer Hint */}
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-4 py-2 text-[11px] text-slate-500">
          <span>Use ↑ ↓ arrows and Enter to navigate</span>
          <span>Esc to close</span>
        </div>
      </div>
    </div>
  );
}
