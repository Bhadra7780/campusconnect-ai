import { Target, Compass, AlertTriangle, Sparkles, ShieldCheck, Globe, ArrowRight } from 'lucide-react';
import PageMeta from '../components/PageMeta';
import SectionHeading from '../components/SectionHeading';
import Button from '../components/Button';

const PROBLEMS = [
  {
    title: 'Scattered Advice & Tutorial Overload',
    description:
      'College students often waste months jumping between random playlists without knowing which skills or projects employers actually expect for an entry-level role.',
  },
  {
    title: 'Resumes Without Impact Framing',
    description:
      'Many capable freshers get filtered out early because their resumes list coursework instead of clear technical skills and measurable project outcomes.',
  },
  {
    title: 'Uncertain & Unverified Opportunities',
    description:
      'Students spend hours scrolling through forwarded links and expired postings instead of having one structured place to search, save, and prepare.',
  },
];

const DIFFERENTIATORS = [
  {
    icon: Sparkles,
    title: 'Connected Career Copilot',
    description:
      'Your profile, roadmap, resume feedback, interview prep, and saved opportunities work together instead of sitting in disconnected tools.',
  },
  {
    icon: Globe,
    title: 'India First, Worldwide Vision',
    description:
      'Built around Indian college semesters, campus placements, and off-campus fresher hiring—while keeping technical standards global.',
  },
  {
    icon: ShieldCheck,
    title: 'Honest, Privacy-First Engineering',
    description:
      'We never invent fake testimonials or unverified job counts, and student data is designed around Row Level Security and strict server-side AI boundaries.',
  },
];

export default function AboutPage() {
  return (
    <>
      <PageMeta
        title="About Us — CampusConnect AI"
        description="Learn about the mission, vision, and student-first engineering behind CampusConnect AI."
      />

      {/* Hero Header */}
      <section className="bg-navy-grid border-b border-navy-800 py-16 sm:py-22 text-white">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <span className="inline-flex items-center rounded-full border border-electric-400/30 bg-electric-500/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-electric-400">
            About CampusConnect AI
          </span>
          <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
            Bridging the gap between college classrooms and real careers.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            CampusConnect AI is being built from the ground up to give every engineering student,
            college learner, and fresher a clear, trustworthy path from learning skills to getting hired.
          </p>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 md:grid-cols-2 lg:px-8">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-electric-600 text-white">
              <Target className="h-6 w-6" />
            </div>
            <h2 className="mt-5 font-display text-2xl font-bold text-navy-900">Our Mission</h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              Help college students and freshers turn scattered effort into structured momentum by
              combining personalized AI learning roadmaps, practical resume improvement, interview
              preparation, and curated career opportunities in one accessible workspace.
            </p>
          </div>

          <div className="rounded-2xl border border-navy-800 bg-navy-900 p-8 text-white">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-electric-500/20 text-electric-400">
              <Compass className="h-6 w-6" />
            </div>
            <h2 className="mt-5 font-display text-2xl font-bold text-white">Our Vision</h2>
            <p className="mt-3 text-base leading-relaxed text-slate-300">
              Launch across India first—supporting Tier-1, Tier-2, and Tier-3 campuses equally—and
              grow into a worldwide career launchpad where a student’s skills and projects speak
              louder than their college pin code.
            </p>
          </div>
        </div>
      </section>

      {/* Problem We Solve */}
      <section className="border-y border-slate-200/80 bg-slate-50 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="The Problem"
            title="Why talented students still struggle to land their first break"
            description="Effort isn’t the bottleneck—structure and guidance are."
          />

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {PROBLEMS.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <AlertTriangle className="h-6 w-6 text-electric-600" />
                <h3 className="mt-4 font-display text-lg font-bold text-navy-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Solution & Why CampusConnect AI */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Our Solution"
            title="Why CampusConnect AI?"
            description="Designed intentionally as a focused SaaS platform rather than a noisy content feed."
          />

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {DIFFERENTIATORS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-electric-400/60 hover:shadow-md"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-electric-50 text-electric-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-navy-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-12 flex flex-wrap justify-center gap-3">
            <Button variant="primary" size="lg" to="/ai-career">
              Try AI Career Planner
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="lg" to="/opportunities">
              Explore Opportunities
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
