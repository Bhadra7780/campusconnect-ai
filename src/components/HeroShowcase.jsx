import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Map,
  FileText,
  Briefcase,
  CheckCircle2,
  Sparkles,
  ArrowUpRight,
  Clock,
  ArrowRight,
} from 'lucide-react';

const TABS = [
  { id: 'roadmap', label: 'AI Roadmap', icon: Map },
  { id: 'resume', label: 'Resume Tools', icon: FileText },
  { id: 'opportunities', label: 'Opportunities', icon: Briefcase },
];

const INITIAL_STAGES = [
  {
    step: 'Stage 1',
    title: 'HTML, CSS, JavaScript ES6+ & Git Basics',
    done: true,
  },
  {
    step: 'Stage 2',
    title: 'React Hooks, Tailwind CSS & API Integration',
    done: false,
  },
  {
    step: 'Stage 3',
    title: 'Portfolio Project + Mock Technical Interviews',
    done: false,
  },
];

export default function HeroShowcase() {
  const [activeTab, setActiveTab] = useState('roadmap');
  const [stages, setStages] = useState(INITIAL_STAGES);

  function toggleStage(step) {
    setStages((prev) =>
      prev.map((s) => (s.step === step ? { ...s, done: !s.done } : s))
    );
  }

  const completedCount = stages.filter((s) => s.done).length;
  const progressPct = Math.round((completedCount / stages.length) * 100);

  return (
    <div className="relative rounded-2xl border border-white/15 bg-navy-900/90 p-4 shadow-2xl shadow-black/50 backdrop-blur-md sm:p-5">
      {/* Subtle top edge highlight */}
      <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-electric-400/60 to-transparent" />

      {/* Window Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3.5">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-500/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-slate-500/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-electric-400" />
          <span className="ml-2 text-xs font-medium text-slate-300">
            Student Workspace
          </span>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full border border-electric-400/30 bg-electric-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-electric-400">
          <Sparkles className="h-3 w-3" />
          Interactive Preview
        </span>
      </div>

      {/* Tab Switcher */}
      <div
        role="tablist"
        aria-label="CampusConnect AI workspace preview tabs"
        className="mt-4 grid grid-cols-3 gap-1.5 rounded-xl bg-navy-950/90 p-1"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold transition cursor-pointer ${
                isActive
                  ? 'bg-electric-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="mt-4 flex min-h-[268px] flex-col justify-between rounded-xl border border-white/10 bg-navy-950/75 p-4">
        {activeTab === 'roadmap' && (
          <>
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-electric-400">
                    Sample Track · Click any stage to check off
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-white">
                    10-Week Placement Readiness Plan
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-1 text-[11px] text-slate-300">
                  <Clock className="h-3 w-3 text-electric-400" />
                  {progressPct}%
                </span>
              </div>

              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-electric-500 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              <div className="space-y-2 pt-1">
                {stages.map((item) => (
                  <button
                    key={item.step}
                    type="button"
                    onClick={() => toggleStage(item.step)}
                    aria-pressed={item.done}
                    className={`flex w-full items-start gap-3 rounded-lg border p-2.5 text-left transition cursor-pointer ${
                      item.done
                        ? 'border-emerald-500/35 bg-emerald-500/10'
                        : 'border-white/10 bg-white/5 hover:border-electric-400/40'
                    }`}
                  >
                    <CheckCircle2
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        item.done ? 'text-emerald-400' : 'text-slate-400'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-electric-400">
                          {item.step}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {item.done ? 'Checked' : 'Click to mark'}
                        </span>
                      </div>
                      <p
                        className={`mt-0.5 text-xs font-medium ${
                          item.done
                            ? 'text-emerald-100 line-through decoration-emerald-400/60'
                            : 'text-white'
                        }`}
                      >
                        {item.title}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs">
              <span className="text-slate-400">
                {completedCount}/{stages.length} stages checked
              </span>
              <Link
                to="/ai-career"
                className="inline-flex items-center gap-1 font-semibold text-electric-400 transition hover:text-white"
              >
                Build your roadmap
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </>
        )}

        {activeTab === 'resume' && (
          <>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-electric-400">
                    Sample Resume Check
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-white">
                    Fresher ATS & Impact Checklist
                  </p>
                </div>
                <span className="rounded-lg border border-electric-400/30 bg-electric-500/15 px-2.5 py-1 text-xs font-bold text-electric-400">
                  Sample View
                </span>
              </div>

              <div className="space-y-2 pt-1 text-xs">
                <div className="rounded-lg border border-emerald-500/25 bg-emerald-500/10 p-2.5 text-emerald-200">
                  <span className="font-semibold text-emerald-300">Strength:</span> Clean
                  1-page layout with GitHub links and core skills grouped clearly.
                </div>
                <div className="rounded-lg border border-amber-500/25 bg-amber-500/10 p-2.5 text-amber-100">
                  <span className="font-semibold text-amber-300">Suggestion:</span> Replace
                  “Worked on React project” with measurable outcomes and specific tech used.
                </div>
                <div className="rounded-lg border border-white/10 bg-white/5 p-2.5 text-slate-300">
                  <span className="font-semibold text-white">Next Action:</span> Tailor bullet
                  points for Frontend Internship roles before applying.
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs">
              <span className="text-slate-400">Includes live 1-page PDF preview</span>
              <Link
                to="/dashboard?tab=resume"
                className="inline-flex items-center gap-1 font-semibold text-electric-400 transition hover:text-white"
              >
                Open Resume Studio
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </>
        )}

        {activeTab === 'opportunities' && (
          <>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-electric-400">
                    Sample Opportunities Preview
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-white">
                    Curated Roles for Students & Freshers
                  </p>
                </div>
                <span className="text-[11px] text-slate-400">India · Remote</span>
              </div>

              <div className="space-y-2 pt-1">
                {[
                  {
                    role: 'Frontend Engineering Intern',
                    meta: 'Sample SaaS Startup · Remote',
                    tag: 'Internship',
                  },
                  {
                    role: 'Graduate Software Engineer',
                    meta: 'Sample Cloud Platform · Hyderabad',
                    tag: 'Fresher',
                  },
                  {
                    role: 'Data & AI Analyst Intern',
                    meta: 'Sample FinTech Team · Remote',
                    tag: 'Internship',
                  },
                ].map((job) => (
                  <Link
                    key={job.role}
                    to="/opportunities"
                    className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/5 p-2.5 transition hover:border-electric-400/40"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-white">{job.role}</p>
                      <p className="truncate text-[11px] text-slate-400">{job.meta}</p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-electric-600/20 px-2 py-1 text-[10px] font-semibold text-electric-400">
                      {job.tag}
                      <ArrowUpRight className="h-3 w-3" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs">
              <span className="text-slate-400">Filter by location, mode & skills</span>
              <Link
                to="/opportunities"
                className="inline-flex items-center gap-1 font-semibold text-electric-400 transition hover:text-white"
              >
                Explore all listings
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
