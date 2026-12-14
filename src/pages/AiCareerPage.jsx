import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Sparkles,
  Clock,
  CheckCircle2,
  BookmarkPlus,
  Loader2,
  Info,
  Target,
  AlertCircle,
  Copy,
} from 'lucide-react';
import PageMeta from '../components/PageMeta';
import Button from '../components/Button';
import { ROADMAP_PREVIEW_TRACKS } from '../assets/sampleData';
import { generateCareerRoadmap } from '../services/aiService';
import { isSupabaseConfigured, supabase } from '../services/supabaseClient';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const SAVED_ROADMAPS_KEY = 'campusconnect_saved_roadmaps_v1';

export default function AiCareerPage() {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') || 'Frontend Developer';
  const initialLevel = searchParams.get('level') || 'Beginner';

  const [goal, setGoal] = useState(
    ROADMAP_PREVIEW_TRACKS[initialRole] ? initialRole : 'Frontend Developer'
  );
  const [customGoal, setCustomGoal] = useState('');
  const [level, setLevel] = useState(
    initialLevel === 'Intermediate' ? 'Intermediate' : 'Beginner'
  );
  const [hoursPerWeek, setHoursPerWeek] = useState(10);

  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();

  // Generate an initial preview automatically on load
  useEffect(() => {
    let active = true;
    async function initRoadmap() {
      setLoading(true);
      try {
        const result = await generateCareerRoadmap({
          goal: initialRole,
          level: initialLevel === 'Intermediate' ? 'Intermediate' : 'Beginner',
          hoursPerWeek: 10,
        });
        if (active) setRoadmap(result);
      } catch {
        if (active) setError('Could not load initial roadmap preview.');
      } finally {
        if (active) setLoading(false);
      }
    }
    initRoadmap();
    return () => {
      active = false;
    };
  }, [initialRole, initialLevel]);

  async function handleGenerate(e) {
    e.preventDefault();
    const chosenGoal = goal === 'Custom' ? customGoal.trim() : goal;

    if (!chosenGoal || chosenGoal.length < 3) {
      setError('Please enter a career goal (at least 3 characters).');
      return;
    }

    setError('');
    setLoading(true);
    try {
      const result = await generateCareerRoadmap({
        goal: chosenGoal,
        level,
        hoursPerWeek: Number(hoursPerWeek),
      });
      setRoadmap(result);
      showToast({
        type: 'success',
        title: result.isDemo ? 'Demo Roadmap Generated' : 'AI Roadmap Generated',
        message: `${chosenGoal} (${level}) · ~${result.estimatedWeeks} weeks`,
      });
    } catch (err) {
      setError(err?.message || 'Failed to generate roadmap. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  function toggleStageComplete(stageId) {
    setRoadmap((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        stages: prev.stages.map((s) =>
          s.id === stageId ? { ...s, completed: !s.completed } : s
        ),
      };
    });
  }

  async function handleSaveRoadmap() {
    if (!roadmap) return;
    setSaving(true);

    try {
      const completedCount = roadmap.stages.filter((s) => s.completed).length;
      const progressPercent = Math.round(
        (completedCount / Math.max(roadmap.stages.length, 1)) * 100
      );

      if (isSupabaseConfigured && supabase && isAuthenticated && user && !user.isDemo) {
        const { error: dbError } = await supabase.from('roadmaps').insert({
          user_id: user.id,
          target_role: roadmap.goal,
          skill_level: roadmap.level,
          hours_per_week: roadmap.hoursPerWeek,
          timeline_weeks: roadmap.estimatedWeeks,
          steps_json: roadmap.stages,
          progress_percent: progressPercent,
        });
        if (dbError) throw dbError;
      } else {
        const existing = JSON.parse(
          window.localStorage.getItem(SAVED_ROADMAPS_KEY) || '[]'
        );
        existing.unshift({
          ...roadmap,
          savedId: `rm-${Date.now()}`,
          progressPercent,
          savedAt: new Date().toISOString(),
        });
        window.localStorage.setItem(
          SAVED_ROADMAPS_KEY,
          JSON.stringify(existing.slice(0, 10))
        );
      }

      showToast({
        type: 'success',
        title: 'Roadmap saved!',
        message: 'View and track your saved roadmaps in the Student Dashboard.',
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Could not save roadmap',
        message: err?.message || 'Please try again.',
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleCopyRoadmap() {
    if (!roadmap) return;
    const md = [
      `# ${roadmap.goal} (${roadmap.level}) — ~${roadmap.estimatedWeeks} weeks`,
      roadmap.summary,
      '',
      ...roadmap.stages.map(
        (s) =>
          `## ${s.stage}: ${s.title}\n- Skills: ${s.skills.join(', ')}\n- Project: ${s.project}`
      ),
    ].join('\n');

    try {
      await navigator.clipboard.writeText(md);
      showToast({
        type: 'success',
        title: 'Roadmap copied as Markdown',
        message: 'Paste it into Notion, Google Docs, or your GitHub notes.',
      });
    } catch {
      showToast({ type: 'error', title: 'Clipboard access blocked' });
    }
  }

  const completedStages = roadmap
    ? roadmap.stages.filter((s) => s.completed).length
    : 0;

  return (
    <>
      <PageMeta
        title="AI Career Roadmap Generator — CampusConnect AI"
        description="Enter your career goal, current skill level, and weekly study time to build a structured learning roadmap."
      />

      <section className="bg-navy-grid border-b border-navy-800 py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-electric-400/30 bg-electric-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-electric-400">
            <Sparkles className="h-3.5 w-3.5" />
            AI Career Planner
          </span>
          <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            Build Your Personalized Career Roadmap
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Pick your target role, current skill level, and weekly study hours to generate clear
            learning stages, core skills, portfolio projects, and milestones.
          </p>
        </div>
      </section>

      <section className="bg-slate-50 py-10 sm:py-14">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Left Form */}
          <div className="lg:col-span-4">
            <form
              onSubmit={handleGenerate}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
            >
              <div className="flex items-center gap-2">
                <Target className="h-5 w-5 text-electric-600" />
                <h2 className="font-display text-lg font-bold text-navy-900">
                  Roadmap Inputs
                </h2>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="mt-5 space-y-4">
                <div>
                  <label htmlFor="career-goal" className="block text-sm font-semibold text-navy-900">
                    Career Goal
                  </label>
                  <select
                    id="career-goal"
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 focus:border-electric-600 focus:outline-none"
                  >
                    {Object.keys(ROADMAP_PREVIEW_TRACKS).map((trackName) => (
                      <option key={trackName} value={trackName}>
                        {trackName}
                      </option>
                    ))}
                    <option value="Custom">Custom Career Goal...</option>
                  </select>
                </div>

                {goal === 'Custom' && (
                  <div>
                    <label htmlFor="custom-goal" className="block text-sm font-semibold text-navy-900">
                      Enter Custom Role
                    </label>
                    <input
                      id="custom-goal"
                      type="text"
                      value={customGoal}
                      onChange={(e) => setCustomGoal(e.target.value)}
                      placeholder="e.g., Cloud DevOps Engineer"
                      className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-navy-900 focus:border-electric-600 focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <span className="block text-sm font-semibold text-navy-900">
                    Current Skill Level
                  </span>
                  <div className="mt-1.5 grid grid-cols-2 gap-2">
                    {['Beginner', 'Intermediate'].map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setLevel(lvl)}
                        aria-pressed={level === lvl}
                        className={`rounded-xl border px-3 py-2.5 text-sm font-semibold transition cursor-pointer ${
                          level === lvl
                            ? 'border-electric-600 bg-electric-50 text-electric-700'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="weekly-hours" className="block text-sm font-semibold text-navy-900">
                    Available Learning Time
                  </label>
                  <select
                    id="weekly-hours"
                    value={hoursPerWeek}
                    onChange={(e) => setHoursPerWeek(Number(e.target.value))}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 focus:border-electric-600 focus:outline-none"
                  >
                    <option value={5}>5 hours / week (Busy college schedule)</option>
                    <option value={10}>10 hours / week (Balanced pace)</option>
                    <option value={15}>15+ hours / week (Intensive prep)</option>
                  </select>
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Generating Roadmap...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Generate Roadmap
                    </>
                  )}
                </Button>
              </div>

              <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-electric-600" />
                <span>
                  {isSupabaseConfigured
                    ? 'Connected to Supabase Edge Functions for AI generation.'
                    : 'Running in transparent Demo Mode until your Gemini Edge Function is deployed.'}
                </span>
              </div>
            </form>
          </div>

          {/* Right Roadmap Output */}
          <div className="lg:col-span-8">
            {loading ? (
              <div className="flex min-h-[340px] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-10 text-center">
                <Loader2 className="h-8 w-8 animate-spin text-electric-600" />
                <p className="mt-3 font-display text-base font-bold text-navy-900">
                  Building your structured career roadmap...
                </p>
              </div>
            ) : roadmap ? (
              <div className="space-y-5">
                {/* Summary Card */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">
                          {roadmap.isDemo ? 'Demo Mode Output' : 'Gemini AI Output'}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                          <Clock className="h-3.5 w-3.5 text-electric-600" />
                          ~{roadmap.estimatedWeeks} weeks ({roadmap.hoursPerWeek} hrs/wk)
                        </span>
                      </div>
                      <h2 className="mt-2 font-display text-2xl font-extrabold text-navy-900">
                        {roadmap.goal} — {roadmap.level}
                      </h2>
                      <p className="mt-1 text-sm text-slate-600">{roadmap.summary}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 self-start shrink-0">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleCopyRoadmap}
                      >
                        <Copy className="h-4 w-4" />
                        Copy
                      </Button>
                      <Button
                        variant="navy"
                        size="sm"
                        onClick={handleSaveRoadmap}
                        disabled={saving}
                      >
                        <BookmarkPlus className="h-4 w-4" />
                        {saving ? 'Saving...' : 'Save Roadmap'}
                      </Button>
                    </div>
                  </div>

                  {/* Progress Indicator */}
                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                      <span>Interactive Progress</span>
                      <span>
                        {completedStages} / {roadmap.stages.length} stages marked complete
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-electric-600 transition-all duration-300"
                        style={{
                          width: `${Math.round(
                            (completedStages / Math.max(roadmap.stages.length, 1)) * 100
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Stages Visual Timeline */}
                <div className="relative space-y-5 pl-6 before:absolute before:bottom-6 before:left-2.5 before:top-6 before:w-0.5 before:bg-slate-200 sm:pl-8 sm:before:left-3.5">
                  {roadmap.stages.map((stage, index) => (
                    <div key={stage.id} className="relative">
                      <span
                        aria-hidden="true"
                        className={`absolute -left-6 top-6 flex h-5 w-5 items-center justify-center rounded-full border-2 text-[10px] font-bold sm:-left-8 sm:h-7 sm:w-7 sm:text-xs ${
                          stage.completed
                            ? 'border-emerald-500 bg-emerald-500 text-white'
                            : 'border-electric-600 bg-white text-electric-600'
                        }`}
                      >
                        {index + 1}
                      </span>
                      <article
                        className={`rounded-2xl border bg-white p-6 shadow-xs transition ${
                          stage.completed
                            ? 'border-emerald-300 bg-emerald-50/20'
                            : 'border-slate-200'
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <span className="text-xs font-bold uppercase tracking-wider text-electric-600">
                              {stage.stage}
                            </span>
                          <h3 className="mt-1 font-display text-xl font-bold text-navy-900">
                            {stage.title}
                          </h3>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleStageComplete(stage.id)}
                          aria-pressed={stage.completed}
                          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                            stage.completed
                              ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                              : 'border-slate-200 text-slate-600 hover:border-electric-500 hover:text-electric-600'
                          }`}
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          {stage.completed ? 'Completed' : 'Mark complete'}
                        </button>
                      </div>

                      {/* Skills */}
                      <div className="mt-4">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                          Skills to Learn
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {stage.skills.map((skill) => (
                            <span
                              key={skill}
                              className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-800"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Project */}
                      <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                        <p className="text-xs font-bold uppercase tracking-wider text-navy-900">
                          Hands-On Project
                        </p>
                        <p className="mt-1 text-sm text-slate-700">{stage.project}</p>
                      </div>

                      {/* Milestones */}
                      {stage.milestones?.length > 0 && (
                        <div className="mt-4">
                          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                            Key Milestones
                          </p>
                          <ul className="mt-2 space-y-1.5">
                            {stage.milestones.map((m) => (
                              <li
                                key={m}
                                className="flex items-start gap-2 text-sm text-slate-700"
                              >
                                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-electric-600" />
                                <span>{m}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </article>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </section>
    </>
  );
}
