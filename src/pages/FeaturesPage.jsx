import {
  Map,
  FileText,
  Briefcase,
  MessageSquareCode,
  Users,
  FolderGit2,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import PageMeta from '../components/PageMeta';
import Button from '../components/Button';
import SectionHeading from '../components/SectionHeading';

const FEATURES_LIST = [
  {
    icon: Map,
    badge: 'Available · Demo Mode',
    available: true,
    title: 'Career Roadmaps',
    description:
      'Explore structured roadmap previews based on your career goal, current skill level, and weekly study hours. Live AI generation requires the connected Gemini service.',
    highlights: [
      'Role-specific stages (Frontend, Backend, Data Analyst, AI/ML)',
      'Adjustable timelines for busy semester schedules',
      'Interactive milestone checklists inside your dashboard',
    ],
    ctaLabel: 'Open Career Planner',
    ctaTo: '/ai-career',
  },
  {
    icon: FileText,
    badge: 'Available · Demo Mode',
    available: true,
    title: 'Resume Builder & Analyzer',
    description:
      'Build a fresher-friendly resume and get rule-based feedback on project descriptions, skills, and summaries.',
    highlights: [
      'Structured fresher-friendly resume form',
      'Actionable strength & improvement feedback',
      'AI rewriting requires the connected Gemini service',
    ],
    ctaLabel: 'Open Resume Tool in Dashboard',
    ctaTo: '/dashboard?tab=resume',
  },
  {
    icon: Briefcase,
    badge: 'Available · Demo Mode',
    available: true,
    title: 'Internship & Job Finder',
    description:
      'Search and filter clearly labeled sample listings by work mode, location, and skills. Saved listings stay in this browser in Demo Mode.',
    highlights: [
      'Fast search across roles, skills, and cities',
      'One-click Save bookmarks stored in this browser',
      'Transparent sample labels until verified DB listings launch',
    ],
    ctaLabel: 'Browse Opportunities',
    ctaTo: '/opportunities',
  },
  {
    icon: MessageSquareCode,
    badge: 'Available · Demo Mode',
    available: true,
    title: 'Interview Preparation',
    description:
      'Practice technical and HR questions with structured, rule-based feedback. Personalized AI coaching requires the connected Gemini service.',
    highlights: [
      'Role-specific technical & STAR-method HR questions',
      'Guided hints before you write your response',
      'Instant structure feedback and next-step tips',
    ],
    ctaLabel: 'Practice Interviews in Dashboard',
    ctaTo: '/dashboard?tab=interview',
  },
  {
    icon: Users,
    badge: 'Planned',
    available: false,
    title: 'Student Community',
    description:
      'Connect with peers across engineering colleges and universities to exchange study plans, placement prep notes, and encouragement.',
    highlights: [
      'Topic & role-focused discussion rooms',
      'Moderated, spam-free campus channels',
      'Peer accountability groups',
    ],
  },
  {
    icon: FolderGit2,
    badge: 'Planned',
    available: false,
    title: 'Project Collaboration',
    description:
      'Find student teammates across frontend, backend, and design to ship real portfolio projects and prepare for hackathons together.',
    highlights: [
      'Skill-matched teammate discovery',
      'Real-world capstone & hackathon project ideas',
      'GitHub portfolio guidance',
    ],
  },
];

export default function FeaturesPage() {
  return (
    <>
      <PageMeta
        title="Features — CampusConnect AI"
        description="Explore CampusConnect AI features: AI Career Roadmaps, AI Resume Builder, Internship Finder, Interview Prep, Community, and Project Collaboration."
      />

      <section className="bg-navy-grid border-b border-navy-800 py-16 sm:py-22 text-white">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <span className="inline-flex items-center rounded-full border border-electric-400/30 bg-electric-500/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-electric-400">
            Platform Features
          </span>
          <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
            Built step by step for real career readiness.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Try the current career tools in Demo Mode. Student community and project collaboration
            are planned; this page shows what works today and what is coming later.
          </p>
        </div>
      </section>

      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-2">
            {FEATURES_LIST.map((feature) => {
              const Icon = feature.icon;
              const isAvailable = feature.available;

              return (
                <article
                  key={feature.title}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-7 shadow-xs transition hover:border-electric-400/60 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-electric-50 text-electric-600">
                        <Icon className="h-6 w-6" />
                      </div>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          isAvailable
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {feature.badge}
                      </span>
                    </div>

                    <h2 className="mt-5 font-display text-2xl font-bold text-navy-900">
                      {feature.title}
                    </h2>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                      {feature.description}
                    </p>

                    <ul className="mt-5 space-y-2.5">
                      {feature.highlights.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2.5 text-sm text-slate-700"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-electric-600" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-7 border-t border-slate-100 pt-5">
                    {isAvailable ? (
                      <Button variant="primary" size="sm" to={feature.ctaTo}>
                        {feature.ctaLabel}
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    ) : (
                      <p className="text-sm font-medium text-slate-500">
                        Planned for a future release
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-t border-slate-200 bg-slate-50 py-14">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-navy-900 text-electric-400">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <SectionHeading
            title="Security & Privacy Built Into Every Feature"
            description="API keys stay strictly on server-side Edge Functions, private student data is isolated by PostgreSQL Row Level Security (RLS), and Demo Mode is always clearly labelled."
          />
        </div>
      </section>
    </>
  );
}
