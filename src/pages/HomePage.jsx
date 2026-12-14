import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Map,
  FileText,
  Briefcase,
  MessageSquareCode,
  Users,
  FolderGit2,
  Search,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  Compass,
  Layers,
  Zap,
  Info,
  MapPin,
  Bookmark,
} from 'lucide-react';
import PageMeta from '../components/PageMeta';
import Button from '../components/Button';
import SectionHeading from '../components/SectionHeading';
import HeroShowcase from '../components/HeroShowcase';
import OpportunityCard from '../components/OpportunityCard';
import FaqAccordion from '../components/FaqAccordion';
import Modal from '../components/Modal';
import {
  SAMPLE_OPPORTUNITIES,
  ROADMAP_PREVIEW_TRACKS,
  HOME_FAQS,
} from '../assets/sampleData';
import { useSavedOpportunities } from '../hooks/useSavedOpportunities';
import { useToast } from '../context/ToastContext';

const FEATURE_CARDS = [
  {
    icon: Map,
    title: 'AI Career Roadmaps',
    stage: 'Stage 1 MVP',
    description:
      'Turn your target role, current skill level, and weekly study hours into a clear step-by-step learning plan with projects.',
    to: '/ai-career',
  },
  {
    icon: FileText,
    title: 'AI Resume Builder & Analyzer',
    stage: 'Stage 1 MVP',
    description:
      'Structure fresher-friendly resumes and get actionable suggestions to strengthen project descriptions and role keywords.',
    to: '/features',
  },
  {
    icon: Briefcase,
    title: 'Internship & Job Finder',
    stage: 'Stage 1 MVP',
    description:
      'Filter internships and entry-level roles by location, work mode, and skills—and bookmark favorites to track applications.',
    to: '/opportunities',
  },
  {
    icon: MessageSquareCode,
    title: 'AI Interview Preparation',
    stage: 'Stage 1 MVP',
    description:
      'Practice role-specific technical and HR questions with structured feedback so you walk into campus placements prepared.',
    to: '/features',
  },
  {
    icon: Users,
    title: 'Student Community',
    stage: 'Stage 2 Growth',
    description:
      'Connect with engineering and college peers across campuses to share resources, interview experiences, and study goals.',
    to: '/features',
  },
  {
    icon: FolderGit2,
    title: 'Project Collaboration',
    stage: 'Stage 2 Growth',
    description:
      'Discover real portfolio project ideas, form balanced student teams, and ship work that stands out to recruiters.',
    to: '/features',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Set Your Career Goal',
    description:
      'Create your student profile with your branch, graduation year, current skills, and the roles you want to target.',
  },
  {
    step: '02',
    title: 'Follow a Clear AI Plan',
    description:
      'Generate a structured roadmap, build real projects, and refine your fresher resume with clear, practical feedback.',
  },
  {
    step: '03',
    title: 'Prepare & Apply Smarter',
    description:
      'Practice interviews tailored to your role, save relevant internships and jobs, and track every step from one dashboard.',
  },
];

const STUDENT_BENEFITS = [
  {
    icon: Compass,
    title: 'Clarity Over Tutorial Overload',
    description:
      'Stop jumping between random playlists. Know what to learn next, why it matters, and which project proves your skill.',
  },
  {
    icon: Layers,
    title: 'Everything Connected in One Place',
    description:
      'Your roadmap, resume, interview practice, and saved opportunities share one student profile instead of living in separate apps.',
  },
  {
    icon: Zap,
    title: 'Built for India First, Ready Worldwide',
    description:
      'Designed around Indian college schedules, off-campus fresher hiring, and remote global opportunities—fast even on mobile data.',
  },
  {
    icon: ShieldCheck,
    title: 'Honest Listings & Privacy First',
    description:
      'We clearly label sample previews, avoid fake testimonials, and protect student records with strict server-side security rules.',
  },
];

export default function HomePage() {
  const [oppFilter, setOppFilter] = useState('All');
  const [oppQuery, setOppQuery] = useState('');
  const [selectedOpportunity, setSelectedOpportunity] = useState(null);

  const [previewRole, setPreviewRole] = useState('Frontend Developer');
  const [previewLevel, setPreviewLevel] = useState('Beginner');

  const { isSaved, toggleSave } = useSavedOpportunities();
  const { showToast } = useToast();

  const filteredOpportunities = useMemo(() => {
    return SAMPLE_OPPORTUNITIES.filter((item) => {
      const matchesFilter =
        oppFilter === 'All' ||
        item.type === oppFilter ||
        item.mode === oppFilter;
      const q = oppQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.skills.some((skill) => skill.toLowerCase().includes(q));
      return matchesFilter && matchesQuery;
    });
  }, [oppFilter, oppQuery]);

  const roadmapStages =
    ROADMAP_PREVIEW_TRACKS[previewRole]?.[previewLevel] || [];

  function handleToggleSave(opportunity) {
    const added = toggleSave(opportunity.id);
    showToast({
      type: added ? 'success' : 'info',
      title: added ? 'Saved to your preview list' : 'Removed from saved list',
      message: `${opportunity.title} (${opportunity.type})`,
    });
  }

  return (
    <>
      <PageMeta
        title="CampusConnect AI — Your Future Starts Here"
        description="Connect. Learn. Build. Get Hired. AI-powered career roadmaps, resume tools, interview prep, and opportunities for college students and freshers."
      />

      {/* 1. HERO SECTION */}
      <section className="bg-navy-grid relative overflow-hidden border-b border-navy-800">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Copy */}
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-electric-400/30 bg-electric-500/10 px-3.5 py-1.5 text-xs font-semibold text-electric-400">
                <span className="h-2 w-2 rounded-full bg-electric-400" />
                Connect. Learn. Build. Get Hired.
              </div>

              <h1 className="mt-5 font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl lg:leading-[1.08]">
                Your Future{' '}
                <span className="text-electric-400">Starts Here.</span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                CampusConnect AI helps college students, engineering learners, and freshers go from
                classroom theory to career-ready—with personalized AI learning roadmaps, stronger
                resumes, interview practice, and curated opportunities.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button variant="primary" size="lg" to="/auth?mode=register">
                  Register Free
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button variant="outlineLight" size="lg" to="/opportunities">
                  Explore Opportunities
                </Button>
              </div>

              {/* Honest Product Pillars (No Fake Numbers) */}
              <div className="mt-9 flex flex-wrap gap-x-6 gap-y-2.5 border-t border-white/10 pt-6 text-xs font-medium text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-electric-400" />
                  Free Student Tier (₹0 Start)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-electric-400" />
                  India First · Global Ready
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-electric-400" />
                  Built for Freshers & Campuses
                </span>
              </div>
            </div>

            {/* Right Interactive Showcase */}
            <div className="lg:col-span-6">
              <HeroShowcase />
            </div>
          </div>
        </div>
      </section>

      {/* CONNECTED CAREER ECOSYSTEM STRIP */}
      <section className="border-b border-slate-200/80 bg-slate-50/90 py-6">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { step: '01', label: 'AI Career Mentor', sub: 'Personalized roadmaps', to: '/dashboard?tab=mentor' },
              { step: '02', label: 'Skill Gap Analyzer', sub: 'Readiness & missing skills', to: '/dashboard?tab=skill-gap' },
              { step: '03', label: 'A4 Resume Studio', sub: '3 templates & PDF export', to: '/dashboard?tab=resume' },
              { step: '04', label: 'Jobs & Applications', sub: '7-stage status tracker', to: '/opportunities' },
            ].map((item) => (
              <Link
                key={item.step}
                to={item.to}
                className="group flex items-center gap-3 rounded-xl border border-slate-200/80 bg-white px-3.5 py-3 shadow-2xs transition hover:border-electric-400 hover:shadow-sm"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-electric-50 font-display text-xs font-extrabold text-electric-700 transition group-hover:bg-electric-600 group-hover:text-white">
                  {item.step}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-display text-xs font-bold text-navy-900 sm:text-sm">
                    {item.label}
                  </p>
                  <p className="truncate text-[11px] text-slate-500">{item.sub}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 2. FEATURED FEATURES */}
      <section className="bg-white py-18 sm:py-22">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Platform Capabilities"
            title="Everything a student needs to become career-ready"
            description="Built in focused stages so every tool feels simple, practical, and connected to your actual career goals."
          />

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURE_CARDS.map((feature) => {
              const Icon = feature.icon;
              const isStageOne = feature.stage.includes('Stage 1');
              return (
                <div
                  key={feature.title}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-electric-400/60 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-electric-50 text-electric-600 transition-colors group-hover:bg-electric-600 group-hover:text-white">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          isStageOne
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {feature.stage}
                      </span>
                    </div>

                    <h3 className="mt-5 font-display text-lg font-bold text-navy-900">
                      {feature.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {feature.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-2">
                    <Link
                      to={feature.to}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-electric-600 transition hover:text-electric-700"
                    >
                      Learn more
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. HOW IT WORKS */}
      <section id="how-it-works" className="border-y border-slate-200/80 bg-slate-50 py-18 sm:py-22">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="How It Works"
            title="Three structured steps from campus to offer"
            description="No confusing dashboards or endless theory—just clear weekly momentum."
          />

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {HOW_IT_WORKS.map((item) => (
              <div
                key={item.step}
                className="relative rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 font-display text-sm font-extrabold text-electric-400">
                  {item.step}
                </span>
                <h3 className="mt-5 font-display text-xl font-bold text-navy-900">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. CAREER OPPORTUNITIES PREVIEW */}
      <section id="opportunities-preview" className="bg-white py-18 sm:py-22">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <SectionHeading
              align="left"
              eyebrow="Opportunities Preview"
              title="Discover internships & fresher roles"
              description="Search by skill or location, filter by role type, and bookmark openings to revisit anytime."
            />
            <Button variant="outline" to="/opportunities" className="shrink-0 self-start">
              View full opportunities page
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>

          {/* Transparent Sample Data Notice */}
          <div className="mt-7 flex items-start gap-3 rounded-xl border border-blue-200 bg-electric-50/70 p-4 text-sm text-navy-900">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-electric-600" />
            <p className="leading-relaxed">
              <span className="font-semibold">Transparent Preview Mode:</span> The cards below are
              clearly labelled <span className="font-semibold">sample preview listings</span> so you
              can test search, filtering, and saving right now. Real verified employer listings will
              appear once our Supabase database is connected.
            </p>
          </div>

          {/* Search & Filter Controls */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-sm">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={oppQuery}
                onChange={(e) => setOppQuery(e.target.value)}
                placeholder="Search by role, skill (React, Python), city..."
                aria-label="Search sample opportunities"
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-navy-900 placeholder:text-slate-400 focus:border-electric-600 focus:outline-none focus:ring-2 focus:ring-electric-500/20"
              />
            </div>

            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter opportunities">
              {['All', 'Internship', 'Full-Time', 'Remote'].map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setOppFilter(filter)}
                  aria-pressed={oppFilter === filter}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                    oppFilter === filter
                      ? 'bg-navy-900 text-white'
                      : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-navy-900'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          {/* Cards Grid or Empty State */}
          {filteredOpportunities.length > 0 ? (
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              {filteredOpportunities.map((item) => (
                <OpportunityCard
                  key={item.id}
                  opportunity={item}
                  isSaved={isSaved(item.id)}
                  onToggleSave={handleToggleSave}
                  onSelect={setSelectedOpportunity}
                />
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
              <p className="font-display text-base font-bold text-navy-900">
                No sample opportunities matched “{oppQuery}”
              </p>
              <p className="mt-1 text-sm text-slate-600">
                Try clearing your search or switching back to All.
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => {
                  setOppQuery('');
                  setOppFilter('All');
                }}
              >
                Reset filters
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* 5. AI-POWERED FEATURES PREVIEW */}
      <section id="ai-preview" className="bg-navy-grid py-18 sm:py-22 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            dark
            eyebrow="Interactive AI Preview"
            title="Preview how your AI Career Roadmap works"
            description="Choose a career goal and skill level below to inspect a structured sample roadmap. Full live Gemini generation unlocks in the AI integration stage."
          />

          <div className="mt-12 rounded-2xl border border-white/15 bg-navy-900/85 p-5 shadow-2xl backdrop-blur-md sm:p-8">
            <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 lg:flex-row lg:items-center">
              <div className="flex flex-wrap items-center gap-3">
                <div>
                  <label
                    htmlFor="home-role-select"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-400"
                  >
                    Target Career Goal
                  </label>
                  <select
                    id="home-role-select"
                    value={previewRole}
                    onChange={(e) => setPreviewRole(e.target.value)}
                    className="mt-1.5 rounded-xl border border-white/20 bg-navy-950 px-3.5 py-2 text-sm font-semibold text-white focus:border-electric-400 focus:outline-none"
                  >
                    {Object.keys(ROADMAP_PREVIEW_TRACKS).map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Current Skill Level
                  </span>
                  <div className="mt-1.5 inline-flex rounded-xl border border-white/15 bg-navy-950 p-1">
                    {['Beginner', 'Intermediate'].map((level) => (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setPreviewLevel(level)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                          previewLevel === level
                            ? 'bg-electric-600 text-white'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-electric-400/30 bg-electric-500/15 px-3 py-1 text-xs font-semibold text-electric-400">
                  <Sparkles className="h-3.5 w-3.5" />
                  Demo Preview Track
                </span>
                <Button
                  variant="primary"
                  size="sm"
                  to={`/ai-career?role=${encodeURIComponent(previewRole)}&level=${encodeURIComponent(previewLevel)}`}
                >
                  Open Full AI Career Planner
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>

            {/* 3 Roadmap Stages */}
            <div className="mt-6 grid gap-5 lg:grid-cols-3">
              {roadmapStages.map((stage) => (
                <div
                  key={stage.stage}
                  className="flex flex-col justify-between rounded-xl border border-white/10 bg-navy-950/80 p-5"
                >
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-electric-400">
                      {stage.stage}
                    </span>
                    <h3 className="mt-1.5 font-display text-lg font-bold text-white">
                      {stage.title}
                    </h3>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {stage.skills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-200"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 border-t border-white/10 pt-3.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Milestone Project
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-200">
                      {stage.project}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. STUDENT BENEFITS */}
      <section className="bg-white py-18 sm:py-22">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Why CampusConnect AI"
            title="Designed around real student hurdles"
            description="Whether you are in your second year of engineering or a recent graduate preparing for your first tech interview, every detail keeps you moving forward."
          />

          <div className="mt-12 grid gap-6 sm:grid-cols-2">
            {STUDENT_BENEFITS.map((benefit) => {
              const Icon = benefit.icon;
              return (
                <div
                  key={benefit.title}
                  className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-6"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-electric-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-bold text-navy-900">
                      {benefit.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                      {benefit.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. FAQ SECTION */}
      <section id="faq" className="border-t border-slate-200/80 bg-slate-50 py-18 sm:py-22">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Frequently Asked Questions"
            title="Clear answers before you start"
            description="No hidden catches—here is how CampusConnect AI works today and what is coming next."
          />

          <div className="mt-10">
            <FaqAccordion items={HOME_FAQS} />
          </div>
        </div>
      </section>

      {/* 8. FINAL CTA BANNER */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="bg-navy-grid flex flex-col items-start justify-between gap-8 rounded-3xl border border-navy-800 px-6 py-12 sm:px-12 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-wider text-electric-400">
                Connect. Learn. Build. Get Hired.
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                Ready to build your career roadmap?
              </h2>
              <p className="mt-3 text-base text-slate-300">
                Explore sample opportunities, test your personalized career track, and join our
                early student build.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button variant="primary" size="lg" to="/auth?mode=register">
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button variant="outlineLight" size="lg" to="/contact">
                Contact Us
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Opportunity Details Modal */}
      <Modal
        isOpen={Boolean(selectedOpportunity)}
        onClose={() => setSelectedOpportunity(null)}
        title={selectedOpportunity?.title || 'Opportunity Details'}
      >
        {selectedOpportunity && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">
                Sample Preview Listing
              </span>
              <span className="rounded-full bg-electric-50 px-2.5 py-0.5 text-xs font-semibold text-electric-700">
                {selectedOpportunity.type}
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                <MapPin className="h-3.5 w-3.5" />
                {selectedOpportunity.location} ({selectedOpportunity.mode})
              </span>
            </div>

            <p className="text-sm font-semibold text-navy-900">
              {selectedOpportunity.organization}
            </p>
            <p className="text-sm leading-relaxed text-slate-600">
              {selectedOpportunity.summary}
            </p>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Key Skills
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {selectedOpportunity.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
              This is a sample listing used to preview the CampusConnect AI interface. Real
              verified external apply links will be connected when the backend database goes live.
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleToggleSave(selectedOpportunity)}
              >
                <Bookmark className="h-4 w-4" />
                {isSaved(selectedOpportunity.id) ? 'Saved' : 'Save Opportunity'}
              </Button>
              <Button
                variant="primary"
                size="sm"
                to="/opportunities"
                onClick={() => setSelectedOpportunity(null)}
              >
                Explore Opportunities Page
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
