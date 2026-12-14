import { useEffect, useState } from 'react';
import {
  BarChart3,
  Plus,
  Trash2,
  Download,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  PlusCircle,
  Info,
} from 'lucide-react';
import Button from './Button';
import { ROLE_BENCHMARKS } from '../assets/roleBenchmarks';
import { computeSkillGapReport } from '../services/aiService';
import {
  createLearningTask,
  deleteStudentSkill,
  fetchSkillAssessments,
  fetchStudentSkills,
  saveSkillAssessment,
  upsertStudentSkill,
} from '../services/studentDataService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const PROFICIENCY_LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

export default function SkillGapAnalyzer({ onAssessmentSaved, onTasksAdded }) {
  const { user, profile, updateProfile } = useAuth();
  const { showToast } = useToast();

  const [targetRole, setTargetRole] = useState(
    ROLE_BENCHMARKS[profile?.targetRole] ? profile.targetRole : 'Java Backend Developer'
  );
  const [skills, setSkills] = useState([]);
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillLevel, setNewSkillLevel] = useState('Beginner');
  const [report, setReport] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const [skillList, assessList] = await Promise.all([
          fetchStudentSkills(user),
          fetchSkillAssessments(user),
        ]);
        if (!active) return;

        // Seed from profile skills if skills table is empty
        if (skillList.length === 0 && profile?.skills?.length > 0) {
          const seeded = [];
          for (const skName of profile.skills) {
            const rec = await upsertStudentSkill(user, {
              name: skName,
              proficiency: 'Beginner',
            });
            seeded.push(rec);
          }
          if (active) setSkills(seeded);
        } else {
          setSkills(skillList);
        }

        setHistory(assessList);
        if (assessList.length > 0 && assessList[0].report_json) {
          setReport(assessList[0].report_json);
          setTargetRole(assessList[0].target_role);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [user, profile?.skills]);

  async function handleAddSkill(e) {
    e.preventDefault();
    if (!newSkillName.trim()) return;
    try {
      const saved = await upsertStudentSkill(user, {
        name: newSkillName.trim(),
        proficiency: newSkillLevel,
      });
      setSkills((prev) => {
        const without = prev.filter((s) => s.id !== saved.id);
        return [saved, ...without];
      });
      setNewSkillName('');
      showToast({ type: 'success', title: `Skill saved: ${saved.name}` });
    } catch (err) {
      showToast({ type: 'error', title: 'Could not add skill', message: err?.message });
    }
  }

  async function handleChangeSkillLevel(skill, nextLevel) {
    try {
      const updated = await upsertStudentSkill(user, {
        name: skill.name,
        proficiency: nextLevel,
      });
      setSkills((prev) => prev.map((s) => (s.id === skill.id ? updated : s)));
    } catch (err) {
      showToast({ type: 'error', title: 'Update failed', message: err?.message });
    }
  }

  async function handleRemoveSkill(skillId) {
    try {
      await deleteStudentSkill(user, skillId);
      setSkills((prev) => prev.filter((s) => s.id !== skillId));
    } catch (err) {
      showToast({ type: 'error', title: 'Delete failed', message: err?.message });
    }
  }

  async function handleImportFromProfile() {
    const profSkills = profile?.skills || [];
    if (profSkills.length === 0) {
      showToast({
        type: 'info',
        title: 'No skills in profile yet',
        message: 'Add skills in My Profile or enter them directly here.',
      });
      return;
    }

    const updated = [...skills];
    for (const skName of profSkills) {
      const exists = updated.some((s) => s.name.toLowerCase() === skName.toLowerCase());
      if (!exists) {
        const rec = await upsertStudentSkill(user, { name: skName, proficiency: 'Beginner' });
        updated.unshift(rec);
      }
    }
    setSkills(updated);
    showToast({ type: 'success', title: 'Imported skills from My Profile' });
  }

  async function handleSyncBackToProfile() {
    await updateProfile({ skills: skills.map((s) => s.name) });
    showToast({ type: 'success', title: 'Synced skills to your student profile' });
  }

  async function handleGenerateReport() {
    const computed = computeSkillGapReport({ targetRole, studentSkills: skills });
    setReport(computed);
    try {
      const saved = await saveSkillAssessment(user, {
        targetRole,
        readinessScore: computed.readinessScore,
        report: computed,
      });
      setHistory((prev) => [saved, ...prev].slice(0, 10));
      if (onAssessmentSaved) onAssessmentSaved();
      showToast({
        type: 'success',
        title: `Readiness Score: ${computed.readinessScore}%`,
        message: `Skill gap report saved for ${targetRole}.`,
      });
    } catch (err) {
      showToast({ type: 'error', title: 'Could not save report', message: err?.message });
    }
  }

  async function handleAddMissingToTasks() {
    if (!report?.learningOrder?.length) return;
    for (let i = 0; i < Math.min(report.learningOrder.length, 4); i += 1) {
      const item = report.learningOrder[i];
      await createLearningTask(user, {
        title: `Study ${item.name} (${item.currentLevel} → ${item.targetLevel})`,
        weekNumber: i + 1,
        category: 'Skill Gap',
      });
    }
    showToast({
      type: 'success',
      title: 'Added priority skills to Weekly Tasks',
      message: 'Check your Overview tab to track completion.',
    });
    if (onTasksAdded) onTasksAdded();
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-600">
        Loading your skills and assessments...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Step 1 & 2 Controls */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-electric-600" />
            <h2 className="font-display text-lg font-bold text-navy-900">
              1. Select Role & Your Skills
            </h2>
          </div>

          <div className="mt-4">
            <label htmlFor="gap-role" className="block text-xs font-semibold text-navy-900">
              Target Job Role
            </label>
            <select
              id="gap-role"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-navy-900 focus:border-electric-600 focus:outline-none"
            >
              {Object.keys(ROLE_BENCHMARKS).map((roleName) => (
                <option key={roleName} value={roleName}>
                  {roleName}
                </option>
              ))}
            </select>
          </div>

          {/* Add Skill Form */}
          <form onSubmit={handleAddSkill} className="mt-5 space-y-2.5 border-t border-slate-100 pt-4">
            <label htmlFor="new-skill-name" className="block text-xs font-semibold text-navy-900">
              2. Add Your Current Skills & Proficiency
            </label>
            <div className="flex gap-2">
              <input
                id="new-skill-name"
                type="text"
                value={newSkillName}
                onChange={(e) => setNewSkillName(e.target.value)}
                placeholder="e.g., Java, SQL, React"
                className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm text-navy-900 focus:border-electric-600 focus:outline-none"
              />
              <select
                aria-label="Skill proficiency level"
                value={newSkillLevel}
                onChange={(e) => setNewSkillLevel(e.target.value)}
                className="rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-navy-900"
              >
                {PROFICIENCY_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
              <Button type="submit" variant="navy" size="sm" aria-label="Add skill">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </form>

          {/* Import / Sync Buttons */}
          <div className="mt-3 flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={handleImportFromProfile}>
              <Download className="h-3.5 w-3.5" />
              Import from Profile
            </Button>
            <Button variant="outline" size="sm" onClick={handleSyncBackToProfile}>
              Sync to Profile
            </Button>
          </div>

          {/* Current Skill Chips */}
          <div className="mt-4 max-h-56 space-y-2 overflow-y-auto pr-1">
            {skills.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center text-xs text-slate-500">
                Add at least 1 skill above (or import from your profile) to evaluate readiness.
              </p>
            ) : (
              skills.map((sk) => (
                <div
                  key={sk.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
                >
                  <span className="truncate text-xs font-semibold text-navy-900">{sk.name}</span>
                  <div className="flex items-center gap-1.5">
                    <select
                      aria-label={`Proficiency for ${sk.name}`}
                      value={sk.proficiency}
                      onChange={(e) => handleChangeSkillLevel(sk, e.target.value)}
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700"
                    >
                      {PROFICIENCY_LEVELS.map((lvl) => (
                        <option key={lvl} value={lvl}>
                          {lvl}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(sk.id)}
                      aria-label={`Remove ${sk.name}`}
                      className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <Button
            variant="primary"
            size="lg"
            className="mt-5 w-full"
            onClick={handleGenerateReport}
          >
            Generate Skill Gap Report
          </Button>
        </div>

        {/* Step 3: Skill Gap Report */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7">
          {!report ? (
            <div className="flex min-h-[340px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
              <BarChart3 className="h-10 w-10 text-electric-600" />
              <h3 className="mt-3 font-display text-lg font-bold text-navy-900">
                No Skill Gap Report Generated Yet
              </h3>
              <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-600">
                Select your target role, adjust your skill levels on the left, and click{' '}
                <strong>Generate Skill Gap Report</strong> to inspect readiness and missing skills.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Score Header */}
              <div className="flex flex-col justify-between gap-4 rounded-2xl bg-navy-900 p-5 text-white sm:flex-row sm:items-center">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-electric-400">
                    General Role Readiness
                  </span>
                  <h3 className="mt-1 font-display text-2xl font-extrabold">
                    {report.targetRole}
                  </h3>
                  <p className="mt-1 text-xs text-slate-300">{report.roleSummary}</p>
                </div>
                <div className="shrink-0 rounded-2xl border border-white/15 bg-white/10 px-5 py-3 text-center">
                  <p className="font-display text-3xl font-extrabold text-electric-400">
                    {report.readinessScore}%
                  </p>
                  <p className="text-[11px] text-slate-300">Readiness Score</p>
                </div>
              </div>

              {/* Honest Disclaimer */}
              <div className="flex items-start gap-2.5 rounded-xl border border-blue-200 bg-electric-50/70 p-3 text-xs text-navy-900">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-electric-600" />
                <span>{report.disclaimer}</span>
              </div>

              {/* Skill Comparison Bar Visualization */}
              <div>
                <h4 className="font-display text-sm font-bold text-navy-900">
                  Skill Gap Visualization (Your Level vs. Role Benchmark)
                </h4>
                <div className="mt-3 space-y-2.5">
                  {report.comparison.map((item) => {
                    const pct = Math.min(
                      100,
                      Math.round((item.currentScore / Math.max(item.targetScore, 1)) * 100)
                    );
                    return (
                      <div key={item.name} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-navy-900">
                            {item.name}{' '}
                            <span className="font-normal text-slate-500">({item.category})</span>
                          </span>
                          <span
                            className={`font-semibold ${
                              item.status === 'Ready'
                                ? 'text-emerald-700'
                                : item.status === 'Needs Practice'
                                  ? 'text-amber-700'
                                  : 'text-rose-700'
                            }`}
                          >
                            {item.currentLevel} / Target: {item.targetLevel}
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              item.status === 'Ready'
                                ? 'bg-emerald-500'
                                : item.status === 'Needs Practice'
                                  ? 'bg-amber-500'
                                  : 'bg-rose-400'
                            }`}
                            style={{ width: `${Math.max(pct, 6)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Existing vs Missing & Proficiency Breakdown */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    Existing Role Skills ({report.existingSkills.length})
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {report.existingSkills.length > 0 ? (
                      report.existingSkills.map((s) => (
                        <span
                          key={s.name}
                          className="rounded bg-white px-2 py-0.5 text-[11px] font-medium text-emerald-800 ring-1 ring-emerald-200"
                        >
                          {s.name} ({s.currentLevel})
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-slate-500">None matched yet</span>
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                    <AlertTriangle className="h-4 w-4 text-amber-600" />
                    Missing Role Skills ({report.missingSkills.length})
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {report.missingSkills.length > 0 ? (
                      report.missingSkills.map((s) => (
                        <span
                          key={s.name}
                          className="rounded bg-white px-2 py-0.5 text-[11px] font-medium text-amber-900 ring-1 ring-amber-200"
                        >
                          {s.name}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-emerald-700">All benchmark skills covered!</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Proficiency Distribution */}
              <div className="grid grid-cols-3 gap-3 text-center text-xs">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <p className="font-display text-lg font-extrabold text-navy-900">
                    {report.beginnerSkills.length}
                  </p>
                  <p className="text-slate-500">Beginner</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <p className="font-display text-lg font-extrabold text-electric-600">
                    {report.intermediateSkills.length}
                  </p>
                  <p className="text-slate-500">Intermediate</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <p className="font-display text-lg font-extrabold text-emerald-600">
                    {report.advancedSkills.length}
                  </p>
                  <p className="text-slate-500">Advanced</p>
                </div>
              </div>

              {/* Recommended Next Action & Learning Order */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-navy-900">
                    Recommended Next Action & Order
                  </p>
                  {report.learningOrder.length > 0 && (
                    <button
                      type="button"
                      onClick={handleAddMissingToTasks}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-electric-600 hover:underline cursor-pointer"
                    >
                      <PlusCircle className="h-3.5 w-3.5" />
                      Add to Weekly Tasks
                    </button>
                  )}
                </div>
                <p className="mt-1.5 text-sm font-semibold text-navy-900">{report.nextAction}</p>
                {report.learningOrder.length > 0 && (
                  <ol className="mt-2 list-decimal space-y-1 pl-4 text-xs text-slate-700">
                    {report.learningOrder.map((step) => (
                      <li key={step.name}>
                        <strong>{step.name}</strong> — upgrade from {step.currentLevel} to{' '}
                        {step.targetLevel}
                      </li>
                    ))}
                  </ol>
                )}
              </div>

              {/* Suggested Projects & Free Resources */}
              <div className="grid gap-4 sm:grid-cols-2 text-xs">
                <div className="rounded-xl border border-slate-200 p-4">
                  <p className="font-bold text-navy-900">Suggested Projects</p>
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-slate-700">
                    {report.suggestedProjects.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-slate-200 p-4">
                  <p className="font-bold text-navy-900">Official & Free Resources</p>
                  <ul className="mt-2 space-y-1.5">
                    {report.resources.map((res) => (
                      <li key={res.url}>
                        <a
                          href={res.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-electric-600 hover:underline"
                        >
                          {res.title}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Previous Assessment History */}
          {history.length > 0 && (
            <div className="mt-6 border-t border-slate-100 pt-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Recent Assessments
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {history.slice(0, 4).map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => {
                      if (h.report_json) {
                        setReport(h.report_json);
                        setTargetRole(h.target_role);
                      }
                    }}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-navy-900 hover:border-electric-500 cursor-pointer"
                  >
                    {h.target_role}: <strong>{h.readiness_score}%</strong>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
