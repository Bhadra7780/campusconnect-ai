import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  LayoutDashboard,
  User,
  Bot,
  BarChart3,
  FileText,
  Briefcase,
  ClipboardCheck,
  Settings,
  LogOut,
  ArrowRight,
  Info,
  Trash2,
  Download,
  Upload,
  AlertCircle,
  CheckCircle2,
  Plus,
  Calendar,
  Activity,
  MessageSquareCode,
  ShieldCheck,
  KeyRound,
  Bell,
} from 'lucide-react';
import PageMeta from '../components/PageMeta';
import Button from '../components/Button';
import OpportunityCard from '../components/OpportunityCard';
import AiCareerMentor from '../components/AiCareerMentor';
import SkillGapAnalyzer from '../components/SkillGapAnalyzer';
import ResumeBuilderTool from '../components/ResumeBuilderTool';
import InterviewPrepTool from '../components/InterviewPrepTool';
import ApplicationsTracker from '../components/ApplicationsTracker';
import {
  createLearningTask,
  deleteLearningTask,
  exportAllLocalStudentData,
  fetchApplications,
  fetchLearningTasks,
  fetchOpportunitiesCatalog,
  fetchRecentActivities,
  fetchResumeData,
  fetchSkillAssessments,
  fetchStudentSkills,
  toggleLearningTask,
} from '../services/studentDataService';
import { useAuth } from '../context/AuthContext';
import { useSavedOpportunities } from '../hooks/useSavedOpportunities';
import { useToast } from '../context/ToastContext';
import { validateProfileInput } from '../utils/validators';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'profile', label: 'My Profile', icon: User },
  { id: 'mentor', label: 'AI Career Mentor', icon: Bot },
  { id: 'skill-gap', label: 'Skill Gap Analyzer', icon: BarChart3 },
  { id: 'resume', label: 'Resume Builder', icon: FileText },
  { id: 'opportunities', label: 'Jobs & Internships', icon: Briefcase },
  { id: 'applications', label: 'My Applications', icon: ClipboardCheck },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const SAVED_ROADMAPS_KEY = 'campusconnect_saved_roadmaps_v1';

export default function DashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState(
    TABS.some((t) => t.id === initialTab) || initialTab === 'interview'
      ? initialTab
      : 'overview'
  );
  const [mentorSubMode, setMentorSubMode] = useState(
    initialTab === 'interview' ? 'interview' : 'mentor'
  );

  const {
    user,
    profile,
    updateProfile,
    resetPassword,
    signOut,
    isSupabaseConfigured,
  } = useAuth();
  const { savedIds, isSaved, toggleSave } = useSavedOpportunities();
  const { showToast } = useToast();
  const profileImportRef = useRef(null);

  // Dashboard live state
  const [dashLoading, setDashLoading] = useState(true);
  const [dashError, setDashError] = useState('');
  const [skills, setSkills] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [assessments, setAssessments] = useState([]);
  const [resumeSummary, setResumeSummary] = useState(null);
  const [applications, setApplications] = useState([]);
  const [opportunities, setOpportunities] = useState([]);
  const [activities, setActivities] = useState([]);
  const [savedRoadmaps, setSavedRoadmaps] = useState([]);

  // Profile form
  const [profileForm, setProfileForm] = useState({
    fullName: '',
    college: '',
    degree: '',
    branch: '',
    gradYear: '',
    currentYear: '3rd Year',
    targetRole: 'Frontend Developer',
    experienceLevel: 'Beginner',
    skillsText: '',
    interestsText: '',
    linkedinUrl: '',
    githubUrl: '',
    portfolioUrl: '',
    bio: '',
  });
  const [profileError, setProfileError] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const loadDashboardData = useCallback(async () => {
    if (!user) return;
    setDashLoading(true);
    setDashError('');
    try {
      const [sk, tk, asmt, resData, apps, oppRes, act] = await Promise.all([
        fetchStudentSkills(user),
        fetchLearningTasks(user),
        fetchSkillAssessments(user),
        fetchResumeData(user),
        fetchApplications(user),
        fetchOpportunitiesCatalog(user),
        fetchRecentActivities(user),
      ]);
      setSkills(sk);
      setTasks(tk);
      setAssessments(asmt);
      setResumeSummary(resData.resume);
      setApplications(apps);
      setOpportunities(oppRes.items);
      setActivities(act);

      try {
        const rawRm = window.localStorage.getItem(SAVED_ROADMAPS_KEY);
        setSavedRoadmaps(rawRm ? JSON.parse(rawRm) : []);
      } catch {
        setSavedRoadmaps([]);
      }
    } catch (err) {
      setDashError(err?.message || 'Failed to load dashboard data.');
    } finally {
      setDashLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  useEffect(() => {
    const paramTab = searchParams.get('tab');
    if (paramTab === 'interview') {
      setActiveTab('mentor');
      setMentorSubMode('interview');
    } else if (paramTab && TABS.some((t) => t.id === paramTab)) {
      setActiveTab(paramTab);
      if (paramTab === 'mentor') setMentorSubMode('mentor');
    }
  }, [searchParams]);

  useEffect(() => {
    if (profile) {
      setProfileForm({
        fullName: profile.fullName || '',
        college: profile.college || '',
        degree: profile.degree || '',
        branch: profile.branch || '',
        gradYear: profile.gradYear || '',
        currentYear: profile.currentYear || '3rd Year',
        targetRole: profile.targetRole || 'Frontend Developer',
        experienceLevel: profile.experienceLevel || 'Beginner',
        skillsText: Array.isArray(profile.skills) ? profile.skills.join(', ') : '',
        interestsText: Array.isArray(profile.interests) ? profile.interests.join(', ') : '',
        linkedinUrl: profile.linkedinUrl || '',
        githubUrl: profile.githubUrl || '',
        portfolioUrl: profile.portfolioUrl || '',
        bio: profile.bio || '',
      });
    }
  }, [profile]);

  function selectTab(tabId) {
    setActiveTab(tabId);
    setSearchParams({ tab: tabId });
  }

  async function handleEnableDeadlineAlerts() {
    if (!('Notification' in window)) {
      showToast({
        type: 'error',
        title: 'Notifications unavailable',
        message: 'This browser does not support desktop notifications.',
      });
      return;
    }

    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      showToast({
        type: 'error',
        title: 'Notifications not enabled',
        message: 'Allow notifications in browser settings to receive deadline alerts.',
      });
      return;
    }

    const now = Date.now();
    const soon = applications
      .filter((application) => application.deadline)
      .filter((application) => {
        const deadline = new Date(application.deadline).getTime();
        return deadline >= now && deadline <= now + 7 * 24 * 60 * 60 * 1000;
      })
      .slice(0, 3);

    if (soon.length === 0) {
      new Notification('CampusConnect AI', {
        body: 'Deadline alerts are enabled. No application deadlines are due in the next 7 days.',
      });
    } else {
      soon.forEach((application) => {
        new Notification(`Deadline: ${application.title}`, {
          body: `${application.company} — due ${application.deadline}`,
        });
      });
    }

    showToast({
      type: 'success',
      title: 'Deadline alerts enabled',
      message: 'Upcoming application deadlines will be shown as browser notifications.',
    });
  }

  async function handleAddTask(e) {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    try {
      const created = await createLearningTask(user, { title: newTaskTitle.trim() });
      setTasks((prev) => [created, ...prev]);
      setNewTaskTitle('');
      loadDashboardData();
    } catch (err) {
      showToast({ type: 'error', title: 'Could not add task', message: err?.message });
    }
  }

  async function handleToggleTask(task) {
    try {
      const nextVal = await toggleLearningTask(user, task);
      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? { ...t, is_completed: nextVal } : t))
      );
      loadDashboardData();
    } catch (err) {
      showToast({ type: 'error', title: 'Could not update task', message: err?.message });
    }
  }

  async function handleDeleteTask(taskId) {
    try {
      await deleteLearningTask(user, taskId);
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
    } catch (err) {
      showToast({ type: 'error', title: 'Could not remove task', message: err?.message });
    }
  }

  async function handleSaveProfile(e) {
    e.preventDefault();
    setProfileError('');
    const validationErr = validateProfileInput(profileForm);
    if (validationErr) {
      setProfileError(validationErr);
      return;
    }

    setSavingProfile(true);
    try {
      const parsedSkills = profileForm.skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const interests = profileForm.interestsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      await updateProfile({
        fullName: profileForm.fullName.trim(),
        college: profileForm.college.trim(),
        degree: profileForm.degree.trim(),
        branch: profileForm.branch.trim(),
        gradYear: profileForm.gradYear.trim(),
        currentYear: profileForm.currentYear,
        targetRole: profileForm.targetRole,
        experienceLevel: profileForm.experienceLevel,
        skills: parsedSkills,
        interests,
        linkedinUrl: profileForm.linkedinUrl.trim(),
        githubUrl: profileForm.githubUrl.trim(),
        portfolioUrl: profileForm.portfolioUrl.trim(),
        bio: profileForm.bio.trim(),
      });

      showToast({
        type: 'success',
        title: 'Profile updated',
        message: 'Your student profile changes have been saved.',
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Could not update profile',
        message: err?.message || 'Please try again.',
      });
    } finally {
      setSavingProfile(false);
    }
  }

  function handleExportProfile() {
    const exportData = {
      fullName: profileForm.fullName,
      college: profileForm.college,
      degree: profileForm.degree,
      branch: profileForm.branch,
      gradYear: profileForm.gradYear,
      currentYear: profileForm.currentYear,
      targetRole: profileForm.targetRole,
      experienceLevel: profileForm.experienceLevel,
      skills: profileForm.skillsText.split(',').map((s) => s.trim()).filter(Boolean),
      interests: profileForm.interestsText.split(',').map((s) => s.trim()).filter(Boolean),
      linkedinUrl: profileForm.linkedinUrl,
      githubUrl: profileForm.githubUrl,
      portfolioUrl: profileForm.portfolioUrl,
      bio: profileForm.bio,
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'campusconnect-profile.json';
    link.click();
    URL.revokeObjectURL(url);
    showToast({ type: 'success', title: 'Profile exported as JSON' });
  }

  function handleImportProfileFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 200 * 1024) {
      setProfileError('Profile JSON file must be under 200 KB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result || '{}'));
        const nextForm = {
          fullName: String(data.fullName || profileForm.fullName || ''),
          college: String(data.college || ''),
          degree: String(data.degree || ''),
          branch: String(data.branch || ''),
          gradYear: data.gradYear ? String(data.gradYear) : '',
          currentYear: String(data.currentYear || '3rd Year'),
          targetRole: String(data.targetRole || 'Frontend Developer'),
          experienceLevel: String(data.experienceLevel || 'Beginner'),
          skillsText: Array.isArray(data.skills) ? data.skills.join(', ') : '',
          interestsText: Array.isArray(data.interests) ? data.interests.join(', ') : '',
          linkedinUrl: String(data.linkedinUrl || ''),
          githubUrl: String(data.githubUrl || ''),
          portfolioUrl: String(data.portfolioUrl || ''),
          bio: String(data.bio || ''),
        };
        const err = validateProfileInput(nextForm);
        if (err) {
          setProfileError(`Imported file invalid: ${err}`);
          return;
        }
        setProfileForm(nextForm);
        setProfileError('');
        showToast({
          type: 'success',
          title: 'Profile JSON imported',
          message: 'Review fields and click Save Profile.',
        });
      } catch {
        setProfileError('Invalid JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  function handleExportAllData() {
    const bundle = exportAllLocalStudentData(user, profile);
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'campusconnect-full-backup.json';
    link.click();
    URL.revokeObjectURL(url);
    showToast({ type: 'success', title: 'Exported full student workspace backup' });
  }

  function handleClearLocalData() {
    window.localStorage.removeItem(SAVED_ROADMAPS_KEY);
    window.localStorage.removeItem('campusconnect_saved_opportunities_v1');
    window.localStorage.removeItem(`campusconnect_student_workspace_${user?.id || 'demo'}_v1`);
    loadDashboardData();
    showToast({
      type: 'info',
      title: 'Local demo workspace cleared',
      message: 'All locally cached roadmaps, tasks, resume drafts, and applications were reset.',
    });
  }

  // Computed Overview Metrics
  const profileChecks = [
    Boolean(profile?.fullName?.trim()),
    Boolean(profile?.college?.trim()),
    Boolean(profile?.degree?.trim()),
    Boolean(profile?.branch?.trim()),
    Boolean(profile?.gradYear?.trim()),
    Boolean(profile?.currentYear?.trim()),
    Boolean(profile?.targetRole?.trim()),
    Boolean(profile?.skills?.length),
  ];
  const profilePct = Math.round(
    (profileChecks.filter(Boolean).length / profileChecks.length) * 100
  );

  const latestAssessment = assessments[0] || null;
  const completedTaskCount = tasks.filter((t) => t.is_completed).length;
  const savedOpportunities = opportunities.filter((o) => savedIds.includes(o.id));
  const recommendedOpportunities = opportunities.slice(0, 3);
  const upcomingDeadlines = [
    ...applications
      .filter((a) => a.deadline)
      .map((a) => ({ id: a.id, label: `${a.title} (${a.company})`, date: a.deadline })),
    ...tasks
      .filter((t) => t.due_date && !t.is_completed)
      .map((t) => ({ id: t.id, label: t.title, date: t.due_date })),
  ].slice(0, 4);

  return (
    <>
      <PageMeta
        title="Student Dashboard — CampusConnect AI"
        description="Manage your student profile, AI career mentor, skill gap report, resume studio, and job applications."
      />

      {/* Dashboard Header */}
      <section className="bg-navy-grid border-b border-navy-800 py-8 text-white print:hidden">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-electric-400/30 bg-electric-500/15 px-2.5 py-0.5 text-xs font-semibold text-electric-400">
                {profile?.isDemo ? 'Demo Student Session' : 'Verified Account'}
              </span>
              <span className="text-xs text-slate-300">
                {[profile?.degree, profile?.branch, profile?.currentYear]
                  .filter(Boolean)
                  .join(' · ') || 'Complete your academic details'}
              </span>
            </div>
            <h1 className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">
              Welcome, {profile?.fullName || 'Student'}
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Career Goal: <strong className="text-white">{profile?.targetRole || 'Not set'}</strong>
              {profile?.college ? ` · ${profile.college}` : ''}
            </p>
          </div>

          <Button variant="outlineLight" size="sm" onClick={signOut} className="self-start">
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </section>

      {/* Responsive SaaS Sidebar + Content Workspace */}
      <section className="bg-slate-50 py-8 sm:py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Mobile Horizontal Pills */}
          <div
            className="mb-6 flex gap-2 overflow-x-auto pb-2 lg:hidden print:hidden"
            role="tablist"
            aria-label="Dashboard sections mobile"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => selectTab(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-navy-900 text-white shadow-xs'
                      : 'border border-slate-200 bg-white text-slate-600 hover:text-navy-900'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="grid gap-8 lg:grid-cols-12">
            {/* Desktop Left Sidebar */}
            <aside className="hidden lg:col-span-3 lg:block print:hidden" aria-label="Dashboard sidebar">
              <div className="sticky top-24 space-y-5">
                <nav className="space-y-1 rounded-2xl border border-slate-200 bg-white p-2.5 shadow-xs">
                  {TABS.map((tab) => {
                    const Icon = tab.icon;
                    const active = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => selectTab(tab.id)}
                        className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition cursor-pointer ${
                          active
                            ? 'bg-navy-900 text-white shadow-xs'
                            : 'text-slate-600 hover:bg-slate-50 hover:text-navy-900'
                        }`}
                      >
                        <Icon className={`h-4 w-4 ${active ? 'text-electric-400' : 'text-slate-400'}`} />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </nav>

                {/* Profile Completion Meter */}
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-navy-900">Profile Completion</span>
                    <span className="text-electric-600">{profilePct}%</span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-electric-600 transition-all duration-300"
                      style={{ width: `${profilePct}%` }}
                    />
                  </div>
                  <p className="mt-2.5 text-[11px] leading-relaxed text-slate-500">
                    {profilePct < 100
                      ? 'Finish your academic details and skills to personalize mentor & job matches.'
                      : 'Profile complete! Your mentor and skill gap tools are personalized.'}
                  </p>
                  {profilePct < 100 && (
                    <button
                      type="button"
                      onClick={() => selectTab('profile')}
                      className="mt-2 text-xs font-semibold text-electric-600 hover:underline cursor-pointer"
                    >
                      Complete Profile →
                    </button>
                  )}
                </div>
              </div>
            </aside>

            {/* Main Content */}
            <div className="lg:col-span-9 print:col-span-12">
              {dashError && (
                <div
                  role="alert"
                  className="mb-6 flex items-center justify-between rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
                >
                  <span>{dashError}</span>
                  <Button variant="outline" size="sm" onClick={loadDashboardData}>
                    Retry
                  </Button>
                </div>
              )}

              {/* 1. OVERVIEW */}
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  {dashLoading ? (
                    <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
                      Loading your live workspace metrics...
                    </div>
                  ) : (
                    <>
                      {/* Top KPI Grid */}
                      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                            Profile Completion
                          </p>
                          <p className="mt-2 font-display text-2xl font-extrabold text-navy-900">
                            {profilePct}%
                          </p>
                          <p className="mt-1 text-xs text-slate-500">{profile?.targetRole || 'Set role'}</p>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                            Skill Readiness
                          </p>
                          <p className="mt-2 font-display text-2xl font-extrabold text-electric-600">
                            {latestAssessment ? `${latestAssessment.readiness_score}%` : 'Not tested'}
                          </p>
                          <button
                            type="button"
                            onClick={() => selectTab('skill-gap')}
                            className="mt-1 text-xs font-semibold text-electric-600 hover:underline cursor-pointer"
                          >
                            {latestAssessment ? 'Reassess skills →' : 'Run Skill Gap Check →'}
                          </button>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                            Resume Status
                          </p>
                          <p className="mt-2 font-display text-2xl font-extrabold text-navy-900">
                            {resumeSummary
                              ? resumeSummary.last_ai_score
                                ? `${resumeSummary.last_ai_score}/100`
                                : 'Draft Saved'
                              : 'Not started'}
                          </p>
                          <button
                            type="button"
                            onClick={() => selectTab('resume')}
                            className="mt-1 text-xs font-semibold text-electric-600 hover:underline cursor-pointer"
                          >
                            Open Resume Studio →
                          </button>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                            Saved & Applied
                          </p>
                          <p className="mt-2 font-display text-2xl font-extrabold text-electric-600">
                            {savedOpportunities.length} / {applications.length}
                          </p>
                          <button
                            type="button"
                            onClick={() => selectTab('applications')}
                            className="mt-1 text-xs font-semibold text-electric-600 hover:underline cursor-pointer"
                          >
                            Track Applications →
                          </button>
                        </div>
                      </div>

                      {/* Row 2: Skills Progress + Weekly Learning Tasks */}
                      <div className="grid gap-6 lg:grid-cols-12">
                        {/* Weekly Learning Tasks */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7">
                          <div className="flex items-center justify-between">
                            <div>
                              <h2 className="font-display text-lg font-bold text-navy-900">
                                Weekly Learning Tasks
                              </h2>
                              <p className="text-xs text-slate-500">
                                {completedTaskCount} of {tasks.length} completed
                              </p>
                            </div>
                            <Button variant="outline" size="sm" onClick={() => selectTab('mentor')}>
                              Ask Mentor for Tasks
                            </Button>
                          </div>

                          <form onSubmit={handleAddTask} className="mt-4 flex gap-2">
                            <input
                              type="text"
                              value={newTaskTitle}
                              onChange={(e) => setNewTaskTitle(e.target.value)}
                              placeholder="Add a weekly goal (e.g., Practice 10 SQL queries)"
                              className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-electric-600 focus:outline-none"
                            />
                            <Button type="submit" variant="navy" size="sm">
                              <Plus className="h-4 w-4" />
                              Add
                            </Button>
                          </form>

                          <div className="mt-4 space-y-2">
                            {tasks.length === 0 ? (
                              <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center text-xs text-slate-500">
                                No weekly tasks yet. Add one above or import tasks from AI Career Mentor.
                              </p>
                            ) : (
                              tasks.slice(0, 6).map((task) => (
                                <div
                                  key={task.id}
                                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5"
                                >
                                  <button
                                    type="button"
                                    onClick={() => handleToggleTask(task)}
                                    className="flex items-center gap-2.5 text-left text-xs font-medium text-navy-900 cursor-pointer"
                                  >
                                    <CheckCircle2
                                      className={`h-4 w-4 shrink-0 ${
                                        task.is_completed ? 'text-emerald-600' : 'text-slate-300'
                                      }`}
                                    />
                                    <span
                                      className={
                                        task.is_completed ? 'line-through text-slate-400' : ''
                                      }
                                    >
                                      {task.title}
                                    </span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteTask(task.id)}
                                    aria-label="Delete task"
                                    className="text-slate-400 hover:text-rose-600 cursor-pointer"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              ))
                            )}
                          </div>
                        </div>

                        {/* Current Skills & AI Roadmap Card */}
                        <div className="space-y-6 lg:col-span-5">
                          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                            <div className="flex items-center justify-between">
                              <h2 className="font-display text-base font-bold text-navy-900">
                                Current Skills ({skills.length || profile?.skills?.length || 0})
                              </h2>
                              <button
                                type="button"
                                onClick={() => selectTab('skill-gap')}
                                className="text-xs font-semibold text-electric-600 hover:underline cursor-pointer"
                              >
                                Manage
                              </button>
                            </div>
                            <div className="mt-3 flex flex-wrap gap-1.5">
                              {skills.length > 0 ? (
                                skills.slice(0, 8).map((s) => (
                                  <span
                                    key={s.id}
                                    className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-navy-900"
                                  >
                                    {s.name}{' '}
                                    <span className="text-[10px] text-slate-500">
                                      ({s.proficiency})
                                    </span>
                                  </span>
                                ))
                              ) : profile?.skills?.length > 0 ? (
                                profile.skills.map((sk) => (
                                  <span
                                    key={sk}
                                    className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-navy-900"
                                  >
                                    {sk}
                                  </span>
                                ))
                              ) : (
                                <p className="text-xs text-slate-500">
                                  No skills recorded yet. Add them in Skill Gap Analyzer.
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                            <div className="flex items-center justify-between">
                              <h2 className="font-display text-base font-bold text-navy-900">
                                Saved Roadmaps ({savedRoadmaps.length})
                              </h2>
                              <Button variant="outline" size="sm" to="/ai-career">
                                Open Planner
                              </Button>
                            </div>
                            {savedRoadmaps.length > 0 ? (
                              <div className="mt-3 rounded-xl bg-slate-50 p-3 text-xs">
                                <p className="font-bold text-navy-900">
                                  {savedRoadmaps[0].goal} ({savedRoadmaps[0].level})
                                </p>
                                <p className="mt-1 text-slate-600">
                                  Progress: {savedRoadmaps[0].progressPercent || 0}%
                                </p>
                              </div>
                            ) : (
                              <p className="mt-2 text-xs text-slate-500">
                                Generate a custom roadmap in the AI Career Planner and save it here.
                              </p>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Row 3: Recommended Opportunities + Deadlines + Recent Activity */}
                      <div className="grid gap-6 lg:grid-cols-12">
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-6">
                          <div className="flex items-center justify-between">
                            <h2 className="font-display text-base font-bold text-navy-900">
                              Recommended Opportunities
                            </h2>
                            <Button variant="outline" size="sm" to="/opportunities">
                              Browse All
                            </Button>
                          </div>
                          <div className="mt-4 space-y-3">
                            {recommendedOpportunities.map((opp) => (
                              <div
                                key={opp.id}
                                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5"
                              >
                                <div className="min-w-0">
                                  <p className="truncate text-sm font-bold text-navy-900">
                                    {opp.title}
                                  </p>
                                  <p className="truncate text-xs text-slate-600">
                                    {opp.organization} · {opp.location} ({opp.mode})
                                  </p>
                                </div>
                                <Button variant="outline" size="sm" to="/opportunities">
                                  View
                                </Button>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-6 lg:col-span-6">
                          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                            <div className="flex items-center gap-2">
                              <Calendar className="h-4 w-4 text-electric-600" />
                              <h2 className="font-display text-base font-bold text-navy-900">
                                Upcoming Deadlines
                              </h2>
                            </div>
                            {upcomingDeadlines.length === 0 ? (
                              <p className="mt-3 text-xs text-slate-500">
                                No deadlines logged yet. Add deadlines when tracking applications.
                              </p>
                            ) : (
                              <ul className="mt-3 space-y-2 text-xs">
                                {upcomingDeadlines.map((d) => (
                                  <li
                                    key={d.id}
                                    className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2"
                                  >
                                    <span className="font-medium text-navy-900">{d.label}</span>
                                    <span className="font-semibold text-amber-700">{d.date}</span>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>

                          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                            <div className="flex items-center gap-2">
                              <Activity className="h-4 w-4 text-electric-600" />
                              <h2 className="font-display text-base font-bold text-navy-900">
                                Recent Activities
                              </h2>
                            </div>
                            {activities.length === 0 ? (
                              <p className="mt-3 text-xs text-slate-500">
                                Your recent actions across skills, mentor, resume, and jobs will appear here.
                              </p>
                            ) : (
                              <ul className="mt-3 space-y-2 text-xs">
                                {activities.slice(0, 5).map((act) => (
                                  <li
                                    key={act.id}
                                    className="flex items-center justify-between gap-2 border-b border-slate-100 pb-1.5 last:border-0"
                                  >
                                    <span className="text-slate-700">{act.text}</span>
                                    <span className="shrink-0 text-[10px] text-slate-400">
                                      {act.category}
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* 2. MY PROFILE */}
              {activeTab === 'profile' && (
                <div className="grid gap-6 lg:grid-cols-12">
                  <form
                    onSubmit={handleSaveProfile}
                    className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-8"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                      <h2 className="font-display text-xl font-bold text-navy-900">
                        Student Profile Setup
                      </h2>
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          ref={profileImportRef}
                          type="file"
                          accept="application/json"
                          onChange={handleImportProfileFile}
                          className="hidden"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => profileImportRef.current?.click()}
                        >
                          <Upload className="h-3.5 w-3.5" />
                          Import JSON
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={handleExportProfile}
                        >
                          <Download className="h-3.5 w-3.5" />
                          Export JSON
                        </Button>
                      </div>
                    </div>

                    {profileError && (
                      <div
                        role="alert"
                        className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800"
                      >
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{profileError}</span>
                      </div>
                    )}

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="prof-name" className="block text-xs font-semibold text-navy-900">
                          Full Name *
                        </label>
                        <input
                          id="prof-name"
                          type="text"
                          required
                          value={profileForm.fullName}
                          onChange={(e) =>
                            setProfileForm((p) => ({ ...p, fullName: e.target.value }))
                          }
                          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-navy-900 focus:border-electric-600 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="prof-college" className="block text-xs font-semibold text-navy-900">
                          College / University
                        </label>
                        <input
                          id="prof-college"
                          type="text"
                          value={profileForm.college}
                          onChange={(e) =>
                            setProfileForm((p) => ({ ...p, college: e.target.value }))
                          }
                          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-navy-900 focus:border-electric-600 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="prof-degree" className="block text-xs font-semibold text-navy-900">
                          Degree
                        </label>
                        <input
                          id="prof-degree"
                          type="text"
                          value={profileForm.degree}
                          onChange={(e) =>
                            setProfileForm((p) => ({ ...p, degree: e.target.value }))
                          }
                          placeholder="e.g., B.Tech / BCA / MCA"
                          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-navy-900 focus:border-electric-600 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="prof-branch" className="block text-xs font-semibold text-navy-900">
                          Branch / Specialization
                        </label>
                        <input
                          id="prof-branch"
                          type="text"
                          value={profileForm.branch}
                          onChange={(e) =>
                            setProfileForm((p) => ({ ...p, branch: e.target.value }))
                          }
                          placeholder="e.g., Computer Science & Engineering"
                          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-navy-900 focus:border-electric-600 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="prof-current-year" className="block text-xs font-semibold text-navy-900">
                          Current Academic Year
                        </label>
                        <select
                          id="prof-current-year"
                          value={profileForm.currentYear}
                          onChange={(e) =>
                            setProfileForm((p) => ({ ...p, currentYear: e.target.value }))
                          }
                          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900"
                        >
                          <option>1st Year</option>
                          <option>2nd Year</option>
                          <option>3rd Year</option>
                          <option>4th Year</option>
                          <option>Final Year / Graduating</option>
                          <option>Graduate / Fresher</option>
                        </select>
                      </div>
                      <div>
                        <label htmlFor="prof-year" className="block text-xs font-semibold text-navy-900">
                          Graduation Year
                        </label>
                        <input
                          id="prof-year"
                          type="number"
                          min="2015"
                          max="2033"
                          value={profileForm.gradYear}
                          onChange={(e) =>
                            setProfileForm((p) => ({ ...p, gradYear: e.target.value }))
                          }
                          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-navy-900"
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="prof-role" className="block text-xs font-semibold text-navy-900">
                          Target Career Role
                        </label>
                        <select
                          id="prof-role"
                          value={profileForm.targetRole}
                          onChange={(e) =>
                            setProfileForm((p) => ({ ...p, targetRole: e.target.value }))
                          }
                          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900"
                        >
                          <option>Frontend Developer</option>
                          <option>Backend Engineer</option>
                          <option>Java Backend Developer</option>
                          <option>Python Developer</option>
                          <option>Full Stack Developer</option>
                          <option>Data Analyst</option>
                          <option>Software Engineer</option>
                          <option>AI / ML Engineer</option>
                        </select>
                      </div>
                      <div>
                        <label htmlFor="prof-exp" className="block text-xs font-semibold text-navy-900">
                          Experience Level
                        </label>
                        <select
                          id="prof-exp"
                          value={profileForm.experienceLevel}
                          onChange={(e) =>
                            setProfileForm((p) => ({ ...p, experienceLevel: e.target.value }))
                          }
                          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900"
                        >
                          <option>Beginner</option>
                          <option>Intermediate</option>
                          <option>Internship Experience</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="prof-skills" className="block text-xs font-semibold text-navy-900">
                          Technical Skills (comma-separated)
                        </label>
                        <input
                          id="prof-skills"
                          type="text"
                          value={profileForm.skillsText}
                          onChange={(e) =>
                            setProfileForm((p) => ({ ...p, skillsText: e.target.value }))
                          }
                          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-navy-900"
                        />
                      </div>
                      <div>
                        <label htmlFor="prof-interests" className="block text-xs font-semibold text-navy-900">
                          Career Interests (comma-separated)
                        </label>
                        <input
                          id="prof-interests"
                          type="text"
                          value={profileForm.interestsText}
                          onChange={(e) =>
                            setProfileForm((p) => ({ ...p, interestsText: e.target.value }))
                          }
                          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-navy-900"
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                      <input
                        type="url"
                        aria-label="LinkedIn URL"
                        placeholder="https://linkedin.com/in/..."
                        value={profileForm.linkedinUrl}
                        onChange={(e) =>
                          setProfileForm((p) => ({ ...p, linkedinUrl: e.target.value }))
                        }
                        className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                      <input
                        type="url"
                        aria-label="GitHub URL"
                        placeholder="https://github.com/..."
                        value={profileForm.githubUrl}
                        onChange={(e) =>
                          setProfileForm((p) => ({ ...p, githubUrl: e.target.value }))
                        }
                        className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                      <input
                        type="url"
                        aria-label="Portfolio URL"
                        placeholder="https://portfolio..."
                        value={profileForm.portfolioUrl}
                        onChange={(e) =>
                          setProfileForm((p) => ({ ...p, portfolioUrl: e.target.value }))
                        }
                        className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>

                    <textarea
                      rows={3}
                      aria-label="Short bio"
                      placeholder="Short student bio..."
                      value={profileForm.bio}
                      onChange={(e) => setProfileForm((p) => ({ ...p, bio: e.target.value }))}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />

                    <Button type="submit" variant="primary" size="md" disabled={savingProfile}>
                      {savingProfile ? 'Saving...' : 'Save Profile'}
                    </Button>
                  </form>

                  <div className="space-y-4 lg:col-span-4">
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                      <h3 className="font-display text-base font-bold text-navy-900">
                        Account Sync Status
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600">
                        {isSupabaseConfigured
                          ? 'Your profile updates are saved directly to PostgreSQL protected by Row Level Security.'
                          : 'Running in local Demo Mode. Export JSON anytime to keep a backup of your profile.'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* 3. AI CAREER MENTOR (+ INTERVIEW COACH TOGGLE) */}
              {activeTab === 'mentor' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex rounded-xl bg-white p-1 border border-slate-200">
                      <button
                        type="button"
                        onClick={() => setMentorSubMode('mentor')}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                          mentorSubMode === 'mentor'
                            ? 'bg-navy-900 text-white'
                            : 'text-slate-600 hover:text-navy-900'
                        }`}
                      >
                        <Bot className="h-3.5 w-3.5" />
                        Career Mentor Chat
                      </button>
                      <button
                        type="button"
                        onClick={() => setMentorSubMode('interview')}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                          mentorSubMode === 'interview'
                            ? 'bg-navy-900 text-white'
                            : 'text-slate-600 hover:text-navy-900'
                        }`}
                      >
                        <MessageSquareCode className="h-3.5 w-3.5" />
                        Interview Preparation
                      </button>
                    </div>

                    <Button variant="outline" size="sm" to="/ai-career">
                      Open Full Roadmap Generator
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </div>

                  {mentorSubMode === 'mentor' ? (
                    <AiCareerMentor onTasksAdded={loadDashboardData} />
                  ) : (
                    <InterviewPrepTool defaultRole={profile?.targetRole} />
                  )}
                </div>
              )}

              {/* 4. SKILL GAP ANALYZER */}
              {activeTab === 'skill-gap' && (
                <SkillGapAnalyzer
                  onAssessmentSaved={loadDashboardData}
                  onTasksAdded={loadDashboardData}
                />
              )}

              {/* 5. RESUME BUILDER */}
              {activeTab === 'resume' && (
                <ResumeBuilderTool
                  initialName={profile?.fullName}
                  initialRole={profile?.targetRole}
                  onSaved={loadDashboardData}
                />
              )}

              {/* 6. JOBS & INTERNSHIPS */}
              {activeTab === 'opportunities' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                    <div>
                      <h2 className="font-display text-lg font-bold text-navy-900">
                        Saved & Recommended Opportunities
                      </h2>
                      <p className="text-xs text-slate-600">
                        Explore the full search & filters page to discover more roles and add listings.
                      </p>
                    </div>
                    <Button variant="primary" size="sm" to="/opportunities">
                      Open Jobs & Internships Finder
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </div>

                  {savedOpportunities.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                      <p className="font-display text-base font-bold text-navy-900">
                        No saved opportunities yet
                      </p>
                      <p className="mt-1 text-xs text-slate-600">
                        Bookmark internships or jobs on the Opportunities page to see them here.
                      </p>
                      <Button variant="primary" size="sm" to="/opportunities" className="mt-4">
                        Browse Opportunities
                      </Button>
                    </div>
                  ) : (
                    <div className="grid gap-6 md:grid-cols-2">
                      {savedOpportunities.map((item) => (
                        <OpportunityCard
                          key={item.id}
                          opportunity={item}
                          isSaved={isSaved(item.id)}
                          onToggleSave={(opp) => toggleSave(opp.id)}
                          onSelect={() => selectTab('applications')}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* 7. MY APPLICATIONS */}
              {activeTab === 'applications' && (
                <ApplicationsTracker onChanged={loadDashboardData} />
              )}

              {/* 8. SETTINGS */}
              {activeTab === 'settings' && (
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="h-5 w-5 text-electric-600" />
                      <h2 className="font-display text-lg font-bold text-navy-900">
                        Account & Security
                      </h2>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-4 text-xs space-y-1.5">
                      <p>
                        <span className="text-slate-500">Email: </span>
                        <strong className="text-navy-900">{profile?.email}</strong>
                      </p>
                      <p>
                        <span className="text-slate-500">Provider Mode: </span>
                        <strong className="text-navy-900">
                          {isSupabaseConfigured ? 'Supabase Auth + RLS' : 'Local Demo Mode'}
                        </strong>
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={async () => {
                        if (!profile?.email) return;
                        try {
                          const res = await resetPassword(profile.email);
                          showToast({
                            type: 'success',
                            title: res.isDemo ? 'Demo Mode Password Reset' : 'Reset Email Sent',
                            message: res.isDemo
                              ? 'Live password reset emails activate once Supabase Auth is configured.'
                              : `Check ${profile.email} for your password reset link.`,
                          });
                        } catch (err) {
                          showToast({ type: 'error', title: 'Could not send reset', message: err?.message });
                        }
                      }}
                    >
                      <KeyRound className="h-3.5 w-3.5" />
                      Send Password Reset Link
                    </Button>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
                    <div className="flex items-center gap-2">
                      <Info className="h-5 w-5 text-electric-600" />
                      <h2 className="font-display text-lg font-bold text-navy-900">
                        Privacy & Data Portability
                      </h2>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-600">
                      Download a full JSON backup of your profile, skills, tasks, resume, and tracked
                      applications, or clear locally cached demo data.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Button variant="outline" size="sm" onClick={handleExportAllData}>
                        <Download className="h-3.5 w-3.5" />
                        Export All Data (JSON)
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="border-rose-200 text-rose-700 hover:border-rose-400 hover:text-rose-800"
                        onClick={handleClearLocalData}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Reset Local Demo Data
                      </Button>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
                    <div className="flex items-center gap-2">
                      <Bell className="h-5 w-5 text-electric-600" />
                      <h2 className="font-display text-lg font-bold text-navy-900">
                        Application Deadline Alerts
                      </h2>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-600">
                      Enable browser notifications and check upcoming deadlines for the next seven days.
                    </p>
                    <Button variant="outline" size="sm" onClick={handleEnableDeadlineAlerts}>
                      <Bell className="h-3.5 w-3.5" />
                      Enable Deadline Alerts
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
