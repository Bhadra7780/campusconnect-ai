import { useEffect, useRef, useState } from 'react';
import {
  FileText,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Save,
  Eye,
  Printer,
  Copy,
  Upload,
  Download,
  UserCheck,
  Plus,
  Trash2,
  History,
  Info,
} from 'lucide-react';
import Button from './Button';
import { analyzeResumeDraft } from '../services/aiService';
import {
  fetchResumeData,
  saveResumeData,
  saveResumeVersion,
} from '../services/studentDataService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const TEMPLATES = [
  { id: 'classic-ats', label: 'Classic ATS' },
  { id: 'modern-navy', label: 'Modern Navy' },
  { id: 'minimal-tech', label: 'Minimal Tech' },
];

function createEmptyResume(profile) {
  return {
    title: `${profile?.targetRole || 'Primary'} Resume`,
    template: 'classic-ats',
    fullName: profile?.fullName || '',
    targetRole: profile?.targetRole || 'Frontend Developer',
    email: profile?.email || '',
    location: 'India',
    linkedinUrl: profile?.linkedinUrl || '',
    githubUrl: profile?.githubUrl || '',
    portfolioUrl: profile?.portfolioUrl || '',
    summary: profile?.bio || '',
    skills: Array.isArray(profile?.skills) ? profile.skills.join(', ') : '',
    education: [
      {
        institution: profile?.college || '',
        degree: [profile?.degree, profile?.branch].filter(Boolean).join(' · '),
        year: profile?.gradYear || '',
        score: '',
      },
    ],
    projects: [
      {
        title: '',
        techStack: '',
        link: '',
        impact: '',
      },
    ],
    internships: [],
    workExperience: [],
    certifications: '',
    achievements: '',
  };
}

export default function ResumeBuilderTool({ initialName = '', initialRole = 'Frontend Developer', onSaved }) {
  const { user, profile } = useAuth();
  const { showToast } = useToast();
  const importInputRef = useRef(null);

  const [resumeId, setResumeId] = useState(null);
  const [draft, setDraft] = useState(() =>
    createEmptyResume({ ...profile, fullName: profile?.fullName || initialName, targetRole: profile?.targetRole || initialRole })
  );
  const [versions, setVersions] = useState([]);
  const [rightPanel, setRightPanel] = useState('preview'); // 'preview' | 'feedback' | 'versions'
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const { resume, versions: verList } = await fetchResumeData(user);
        if (!active) return;
        if (resume?.sections_json) {
          setResumeId(resume.id);
          setDraft({
            ...createEmptyResume(profile),
            ...resume.sections_json,
            title: resume.title || resume.sections_json.title || 'Primary Resume',
          });
          if (resume.last_ai_feedback_json) {
            setAnalysis(resume.last_ai_feedback_json);
          }
        }
        setVersions(verList || []);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [user]);

  function handleChange(field, value) {
    setDraft((prev) => ({ ...prev, [field]: value }));
  }

  function handleArrayItemChange(section, index, field, value) {
    setDraft((prev) => ({
      ...prev,
      [section]: prev[section].map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      ),
    }));
  }

  function addArrayItem(section, templateObj) {
    setDraft((prev) => ({
      ...prev,
      [section]: [...(prev[section] || []), templateObj],
    }));
  }

  function removeArrayItem(section, index) {
    setDraft((prev) => ({
      ...prev,
      [section]: prev[section].filter((_, idx) => idx !== index),
    }));
  }

  function handleImportFromProfile() {
    if (!profile) return;
    setDraft((prev) => ({
      ...prev,
      fullName: profile.fullName || prev.fullName,
      targetRole: profile.targetRole || prev.targetRole,
      email: profile.email || prev.email,
      linkedinUrl: profile.linkedinUrl || prev.linkedinUrl,
      githubUrl: profile.githubUrl || prev.githubUrl,
      portfolioUrl: profile.portfolioUrl || prev.portfolioUrl,
      skills: profile.skills?.length ? profile.skills.join(', ') : prev.skills,
      summary: prev.summary || profile.bio || '',
      education:
        prev.education?.[0]?.institution
          ? prev.education
          : [
              {
                institution: profile.college || '',
                degree: [profile.degree, profile.branch].filter(Boolean).join(' · '),
                year: profile.gradYear || '',
                score: '',
              },
            ],
    }));
    showToast({
      type: 'success',
      title: 'Imported from My Profile',
      message: 'Your name, education, skills, and links were pulled into the resume.',
    });
  }

  function handleExportJson() {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(draft.fullName || 'resume').toLowerCase().replace(/\s+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast({ type: 'success', title: 'Resume exported as JSON' });
  }

  function handleImportJson(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 300 * 1024) {
      showToast({ type: 'error', title: 'File too large (max 300 KB)' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        setDraft((prev) => ({
          ...prev,
          ...parsed,
          education: Array.isArray(parsed.education) ? parsed.education : prev.education,
          projects: Array.isArray(parsed.projects) ? parsed.projects : prev.projects,
          internships: Array.isArray(parsed.internships) ? parsed.internships : prev.internships,
          workExperience: Array.isArray(parsed.workExperience) ? parsed.workExperience : prev.workExperience,
        }));
        showToast({
          type: 'success',
          title: 'Resume JSON imported',
          message: 'Review your sections and click Save Resume.',
        });
      } catch {
        showToast({ type: 'error', title: 'Invalid JSON file' });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  async function handleSaveResume(saveAsVersion = false) {
    setSaving(true);
    try {
      const saved = await saveResumeData(user, {
        title: draft.title || 'Primary Resume',
        sections: draft,
        aiScore: analysis?.score ?? null,
        aiFeedback: analysis ?? null,
      });
      setResumeId(saved.id);

      if (saveAsVersion) {
        const ver = await saveResumeVersion(user, {
          resumeId: saved.id,
          versionLabel: `Snapshot · ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
          templateName: draft.template || 'classic-ats',
          snapshot: draft,
        });
        setVersions((prev) => [ver, ...prev].slice(0, 8));
      }

      if (onSaved) onSaved();
      showToast({
        type: 'success',
        title: saveAsVersion ? 'Resume & Version Snapshot Saved' : 'Resume Saved',
        message: 'Stored safely to your student account.',
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Save failed',
        message: err?.message || 'Please try again.',
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleAnalyze(e) {
    e.preventDefault();
    setAnalyzing(true);
    try {
      const result = await analyzeResumeDraft(draft);
      setAnalysis(result);
      setRightPanel('feedback');
      showToast({
        type: 'success',
        title: result.isDemo ? 'ATS & Content Checked (Demo Mode)' : 'Gemini Resume Review Ready',
        message: `Readiness Score: ${result.score}/100`,
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Analysis failed',
        message: err?.message || 'Please try again.',
      });
    } finally {
      setAnalyzing(false);
    }
  }

  async function handleCopyText() {
    const lines = [
      draft.fullName || 'Your Name',
      `${draft.targetRole || ''} | ${draft.email || ''} | ${draft.location || ''}`,
      '',
      'SUMMARY',
      draft.summary || '-',
      '',
      'SKILLS',
      draft.skills || '-',
      '',
      'EDUCATION',
      ...(draft.education || []).map((ed) => `${ed.degree} — ${ed.institution} (${ed.year}) ${ed.score ? `| ${ed.score}` : ''}`),
      '',
      'PROJECTS',
      ...(draft.projects || []).filter((p) => p.title).map((p) => `${p.title} (${p.techStack}): ${p.impact}`),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      showToast({ type: 'success', title: 'Resume text copied' });
    } catch {
      showToast({ type: 'error', title: 'Clipboard blocked' });
    }
  }

  const parsedSkills = (draft.skills || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const certsList = (draft.certifications || '')
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
  const achievementsList = (draft.achievements || '')
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-600">
        Loading Resume Studio...
      </div>
    );
  }

  const isModern = draft.template === 'modern-navy';
  const isMinimal = draft.template === 'minimal-tech';

  return (
    <div className="space-y-4">
      {/* Top Toolbar (hidden on PDF Print) */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs print:hidden">
        <div className="flex flex-wrap items-center gap-2">
          <FileText className="h-5 w-5 text-electric-600" />
          <input
            type="text"
            aria-label="Resume title"
            value={draft.title}
            onChange={(e) => handleChange('title', e.target.value)}
            className="rounded-lg border border-slate-200 px-2.5 py-1 text-sm font-bold text-navy-900 focus:border-electric-600 focus:outline-none"
          />
          <select
            aria-label="Select resume template"
            value={draft.template}
            onChange={(e) => handleChange('template', e.target.value)}
            className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-navy-900"
          >
            {TEMPLATES.map((t) => (
              <option key={t.id} value={t.id}>
                Template: {t.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={handleImportFromProfile}>
            <UserCheck className="h-3.5 w-3.5" />
            Import Profile
          </Button>
          <input
            ref={importInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportJson}
            className="hidden"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => importInputRef.current?.click()}
          >
            <Upload className="h-3.5 w-3.5" />
            Import JSON
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={handleExportJson}>
            <Download className="h-3.5 w-3.5" />
            Export JSON
          </Button>
          <Button
            type="button"
            variant="navy"
            size="sm"
            disabled={saving}
            onClick={() => handleSaveResume(true)}
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? 'Saving...' : 'Save & Snapshot'}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* LEFT: Full Multi-Section Editor */}
        <form
          onSubmit={handleAnalyze}
          className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-6 print:hidden"
        >
          {/* Basic Header */}
          <div className="space-y-3">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-navy-900">
              1. Header & Links
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                placeholder="Full Name *"
                value={draft.fullName}
                onChange={(e) => handleChange('fullName', e.target.value)}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-navy-900 focus:border-electric-600 focus:outline-none"
              />
              <input
                type="text"
                placeholder="Target Role (e.g., Java Backend Intern)"
                value={draft.targetRole}
                onChange={(e) => handleChange('targetRole', e.target.value)}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-navy-900 focus:border-electric-600 focus:outline-none"
              />
              <input
                type="email"
                placeholder="Email"
                value={draft.email}
                onChange={(e) => handleChange('email', e.target.value)}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-navy-900 focus:border-electric-600 focus:outline-none"
              />
              <input
                type="text"
                placeholder="City, Country (e.g., Bengaluru, India)"
                value={draft.location}
                onChange={(e) => handleChange('location', e.target.value)}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-navy-900 focus:border-electric-600 focus:outline-none"
              />
              <input
                type="url"
                placeholder="GitHub URL"
                value={draft.githubUrl}
                onChange={(e) => handleChange('githubUrl', e.target.value)}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-navy-900 focus:border-electric-600 focus:outline-none"
              />
              <input
                type="url"
                placeholder="LinkedIn URL"
                value={draft.linkedinUrl}
                onChange={(e) => handleChange('linkedinUrl', e.target.value)}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-navy-900 focus:border-electric-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Summary & Skills */}
          <div className="space-y-3 border-t border-slate-100 pt-4">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-navy-900">
              2. Summary & Technical Skills
            </h3>
            <textarea
              rows={3}
              placeholder="Career summary based strictly on your real background and goals..."
              value={draft.summary}
              onChange={(e) => handleChange('summary', e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-navy-900 focus:border-electric-600 focus:outline-none"
            />
            <input
              type="text"
              placeholder="Technical Skills (comma-separated, e.g., Java, SQL, Spring Boot, Git)"
              value={draft.skills}
              onChange={(e) => handleChange('skills', e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-navy-900 focus:border-electric-600 focus:outline-none"
            />
          </div>

          {/* Education */}
          <div className="space-y-3 border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-navy-900">
                3. Education
              </h3>
              <button
                type="button"
                onClick={() =>
                  addArrayItem('education', { institution: '', degree: '', year: '', score: '' })
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-electric-600 hover:underline cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Education
              </button>
            </div>
            {(draft.education || []).map((ed, idx) => (
              <div key={idx} className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="flex justify-between gap-2">
                  <input
                    type="text"
                    placeholder="College / School Name"
                    value={ed.institution}
                    onChange={(e) =>
                      handleArrayItemChange('education', idx, 'institution', e.target.value)
                    }
                    className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  />
                  {draft.education.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeArrayItem('education', idx)}
                      aria-label="Remove education"
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="Degree & Branch"
                    value={ed.degree}
                    onChange={(e) =>
                      handleArrayItemChange('education', idx, 'degree', e.target.value)
                    }
                    className="col-span-2 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Year (2027)"
                    value={ed.year}
                    onChange={(e) =>
                      handleArrayItemChange('education', idx, 'year', e.target.value)
                    }
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>
                <input
                  type="text"
                  placeholder="CGPA / Percentage (optional — leave blank if preferred)"
                  value={ed.score}
                  onChange={(e) =>
                    handleArrayItemChange('education', idx, 'score', e.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
            ))}
          </div>

          {/* Projects */}
          <div className="space-y-3 border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-navy-900">
                4. Projects
              </h3>
              <button
                type="button"
                onClick={() =>
                  addArrayItem('projects', { title: '', techStack: '', link: '', impact: '' })
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-electric-600 hover:underline cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Project
              </button>
            </div>
            {(draft.projects || []).map((proj, idx) => (
              <div key={idx} className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="flex justify-between gap-2">
                  <input
                    type="text"
                    placeholder="Project Title"
                    value={proj.title}
                    onChange={(e) =>
                      handleArrayItemChange('projects', idx, 'title', e.target.value)
                    }
                    className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  />
                  {draft.projects.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeArrayItem('projects', idx)}
                      aria-label="Remove project"
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Tech Stack (e.g., React, SQL)"
                    value={proj.techStack}
                    onChange={(e) =>
                      handleArrayItemChange('projects', idx, 'techStack', e.target.value)
                    }
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="GitHub / Live Link (optional)"
                    value={proj.link}
                    onChange={(e) =>
                      handleArrayItemChange('projects', idx, 'link', e.target.value)
                    }
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="What did you build and what measurable outcome did it achieve?"
                  value={proj.impact}
                  onChange={(e) =>
                    handleArrayItemChange('projects', idx, 'impact', e.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
            ))}
          </div>

          {/* Internships & Work Experience */}
          <div className="space-y-3 border-t border-slate-100 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-navy-900">
                5. Internships & Work Experience
              </h3>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() =>
                    addArrayItem('internships', { role: '', company: '', duration: '', details: '' })
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-electric-600 hover:underline cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Internship
                </button>
                <button
                  type="button"
                  onClick={() =>
                    addArrayItem('workExperience', { role: '', company: '', duration: '', details: '' })
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-electric-600 hover:underline cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Work Exp
                </button>
              </div>
            </div>

            {['internships', 'workExperience'].map((secKey) =>
              (draft[secKey] || []).map((entry, idx) => (
                <div
                  key={`${secKey}-${idx}`}
                  className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      {secKey === 'internships' ? 'Internship' : 'Work Experience'}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeArrayItem(secKey, idx)}
                      aria-label="Remove entry"
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      placeholder="Role"
                      value={entry.role}
                      onChange={(e) => handleArrayItemChange(secKey, idx, 'role', e.target.value)}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Organization"
                      value={entry.company}
                      onChange={(e) =>
                        handleArrayItemChange(secKey, idx, 'company', e.target.value)
                      }
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Duration"
                      value={entry.duration}
                      onChange={(e) =>
                        handleArrayItemChange(secKey, idx, 'duration', e.target.value)
                      }
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Real responsibilities & impact..."
                    value={entry.details}
                    onChange={(e) => handleArrayItemChange(secKey, idx, 'details', e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>
              ))
            )}
          </div>

          {/* Certifications & Achievements */}
          <div className="space-y-3 border-t border-slate-100 pt-4">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-navy-900">
              6. Certifications & Achievements
            </h3>
            <textarea
              rows={2}
              placeholder="Certifications (one per line, only real earned certificates)"
              value={draft.certifications}
              onChange={(e) => handleChange('certifications', e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-navy-900 focus:border-electric-600 focus:outline-none"
            />
            <textarea
              rows={2}
              placeholder="Achievements / Hackathons / Awards (one per line)"
              value={draft.achievements}
              onChange={(e) => handleChange('achievements', e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-navy-900 focus:border-electric-600 focus:outline-none"
            />
          </div>

          <Button type="submit" variant="primary" size="lg" className="w-full" disabled={analyzing}>
            {analyzing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing Your Resume...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                AI Review & ATS Checklist
              </>
            )}
          </Button>
        </form>

        {/* RIGHT: Live A4 Preview / AI Review / Versions */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-6 print:col-span-12 print:border-0 print:p-0 print:shadow-none">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4 print:hidden">
            <div className="inline-flex rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setRightPanel('preview')}
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  rightPanel === 'preview'
                    ? 'bg-white text-navy-900 shadow-xs'
                    : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                A4 Preview
              </button>
              <button
                type="button"
                onClick={() => setRightPanel('feedback')}
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  rightPanel === 'feedback'
                    ? 'bg-white text-navy-900 shadow-xs'
                    : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                AI Review
              </button>
              <button
                type="button"
                onClick={() => setRightPanel('versions')}
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  rightPanel === 'versions'
                    ? 'bg-white text-navy-900 shadow-xs'
                    : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                <History className="h-3.5 w-3.5" />
                Versions ({versions.length})
              </button>
            </div>

            {rightPanel === 'preview' && (
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={handleCopyText}>
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </Button>
                <Button variant="navy" size="sm" onClick={() => window.print()}>
                  <Printer className="h-3.5 w-3.5" />
                  Export A4 PDF
                </Button>
              </div>
            )}
          </div>

          {rightPanel === 'preview' && (
            <div
              className={`mt-4 min-h-[680px] rounded-xl border border-slate-200 bg-white p-7 text-slate-900 shadow-inner print:mt-0 print:border-0 print:p-0 print:shadow-none ${
                isMinimal ? 'font-sans' : ''
              }`}
            >
              {/* Header */}
              <div
                className={
                  isModern
                    ? 'rounded-xl bg-navy-900 p-5 text-white'
                    : isMinimal
                      ? 'border-b border-slate-300 pb-3'
                      : 'border-b-2 border-navy-900 pb-3 text-center'
                }
              >
                <h3
                  className={`font-display text-2xl font-extrabold ${
                    isModern ? 'text-white' : 'text-navy-900'
                  }`}
                >
                  {draft.fullName || 'Your Full Name'}
                </h3>
                <p
                  className={`mt-0.5 text-sm font-semibold ${
                    isModern ? 'text-electric-400' : 'text-electric-600'
                  }`}
                >
                  {draft.targetRole || 'Target Role'}
                </p>
                <p
                  className={`mt-1.5 text-[11px] ${
                    isModern ? 'text-slate-300' : 'text-slate-600'
                  }`}
                >
                  {[draft.email, draft.location, draft.githubUrl, draft.linkedinUrl]
                    .filter(Boolean)
                    .join('  ·  ') || 'Add email, city, GitHub & LinkedIn links'}
                </p>
              </div>

              <div className="mt-5 space-y-4 text-xs leading-relaxed">
                {draft.summary && (
                  <section>
                    <h4 className="border-b border-slate-200 pb-1 font-display text-[11px] font-bold uppercase tracking-wider text-navy-900">
                      Career Summary
                    </h4>
                    <p className="mt-1.5 text-slate-700">{draft.summary}</p>
                  </section>
                )}

                {parsedSkills.length > 0 && (
                  <section>
                    <h4 className="border-b border-slate-200 pb-1 font-display text-[11px] font-bold uppercase tracking-wider text-navy-900">
                      Technical Skills
                    </h4>
                    <p className="mt-1.5 text-slate-800">{parsedSkills.join(' · ')}</p>
                  </section>
                )}

                {(draft.education || []).some((e) => e.institution || e.degree) && (
                  <section>
                    <h4 className="border-b border-slate-200 pb-1 font-display text-[11px] font-bold uppercase tracking-wider text-navy-900">
                      Education
                    </h4>
                    <div className="mt-1.5 space-y-2">
                      {draft.education
                        .filter((e) => e.institution || e.degree)
                        .map((ed, idx) => (
                          <div key={idx} className="flex justify-between gap-2">
                            <div>
                              <p className="font-bold text-navy-900">{ed.institution}</p>
                              <p className="text-slate-700">{ed.degree}</p>
                            </div>
                            <div className="text-right text-slate-600">
                              <p>{ed.year}</p>
                              {ed.score && <p>{ed.score}</p>}
                            </div>
                          </div>
                        ))}
                    </div>
                  </section>
                )}

                {(draft.projects || []).some((p) => p.title) && (
                  <section>
                    <h4 className="border-b border-slate-200 pb-1 font-display text-[11px] font-bold uppercase tracking-wider text-navy-900">
                      Projects
                    </h4>
                    <div className="mt-1.5 space-y-2.5">
                      {draft.projects
                        .filter((p) => p.title)
                        .map((proj, idx) => (
                          <div key={idx}>
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <p className="font-bold text-navy-900">
                                {proj.title}
                                {proj.techStack && (
                                  <span className="font-normal text-slate-500">
                                    {' '}
                                    | {proj.techStack}
                                  </span>
                                )}
                              </p>
                              {proj.link && (
                                <span className="text-[10px] text-electric-600">{proj.link}</span>
                              )}
                            </div>
                            {proj.impact && <p className="mt-0.5 text-slate-700">{proj.impact}</p>}
                          </div>
                        ))}
                    </div>
                  </section>
                )}

                {((draft.internships || []).length > 0 || (draft.workExperience || []).length > 0) && (
                  <section>
                    <h4 className="border-b border-slate-200 pb-1 font-display text-[11px] font-bold uppercase tracking-wider text-navy-900">
                      Experience & Internships
                    </h4>
                    <div className="mt-1.5 space-y-2.5">
                      {[...(draft.internships || []), ...(draft.workExperience || [])]
                        .filter((e) => e.role || e.company)
                        .map((entry, idx) => (
                          <div key={idx}>
                            <div className="flex justify-between gap-2">
                              <p className="font-bold text-navy-900">
                                {entry.role} — {entry.company}
                              </p>
                              <span className="text-slate-500">{entry.duration}</span>
                            </div>
                            {entry.details && <p className="mt-0.5 text-slate-700">{entry.details}</p>}
                          </div>
                        ))}
                    </div>
                  </section>
                )}

                {certsList.length > 0 && (
                  <section>
                    <h4 className="border-b border-slate-200 pb-1 font-display text-[11px] font-bold uppercase tracking-wider text-navy-900">
                      Certifications
                    </h4>
                    <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-slate-700">
                      {certsList.map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ul>
                  </section>
                )}

                {achievementsList.length > 0 && (
                  <section>
                    <h4 className="border-b border-slate-200 pb-1 font-display text-[11px] font-bold uppercase tracking-wider text-navy-900">
                      Achievements
                    </h4>
                    <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-slate-700">
                      {achievementsList.map((a) => (
                        <li key={a}>{a}</li>
                      ))}
                    </ul>
                  </section>
                )}
              </div>
            </div>
          )}

          {rightPanel === 'feedback' && (
            <div className="mt-4 space-y-4">
              {!analysis ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                  <p className="text-sm font-semibold text-navy-900">No AI review run yet</p>
                  <p className="mt-1 text-xs text-slate-600">
                    Click <strong>AI Review & ATS Checklist</strong> below the editor to get
                    bullet suggestions, missing keywords, and an ATS checklist.
                  </p>
                </div>
              ) : (
                <>
                  <div className="rounded-xl bg-navy-900 p-4 text-white">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-electric-400">
                        ATS Readiness Score
                      </span>
                      <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px]">
                        {analysis.isDemo ? 'Demo Checker' : 'Gemini AI'}
                      </span>
                    </div>
                    <p className="mt-1 font-display text-3xl font-extrabold">{analysis.score} / 100</p>
                    <p className="mt-1 text-[11px] text-slate-300">{analysis.note}</p>
                  </div>

                  <div className="flex items-start gap-2 rounded-xl border border-blue-200 bg-electric-50/70 p-3 text-xs text-navy-900">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-electric-600" />
                    <span>
                      Integrity Rule: Suggestions below only refine wording from details you entered—never fabricating skills, internships, or certificates.
                    </span>
                  </div>

                  {analysis.atsChecklist?.length > 0 && (
                    <div className="rounded-xl border border-slate-200 p-4">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-navy-900">
                        ATS Content Checklist
                      </h4>
                      <ul className="mt-2 space-y-1.5 text-xs">
                        {analysis.atsChecklist.map((item) => (
                          <li key={item.label} className="flex items-center gap-2">
                            {item.passed ? (
                              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                            ) : (
                              <AlertTriangle className="h-4 w-4 text-amber-600" />
                            )}
                            <span className={item.passed ? 'text-slate-800' : 'text-amber-800 font-medium'}>
                              {item.label}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {analysis.bulletSuggestions?.length > 0 && (
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-navy-900">
                        Stronger Bullet Point Ideas
                      </h4>
                      <ul className="mt-2 space-y-2 text-xs text-slate-700">
                        {analysis.bulletSuggestions.map((b) => (
                          <li key={b} className="rounded-lg bg-white p-2.5 border border-slate-200">
                            {b}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {analysis.missingKeywords?.length > 0 && (
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-amber-700">
                        Role Keywords to Consider (If You Know Them)
                      </h4>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {analysis.missingKeywords.map((kw) => (
                          <span
                            key={kw}
                            className="rounded-md bg-amber-50 px-2 py-1 text-xs font-medium text-amber-900 ring-1 ring-amber-200"
                          >
                            {kw}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {analysis.improvements?.length > 0 && (
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-navy-900">
                        Actionable Improvements
                      </h4>
                      <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                        {analysis.improvements.map((imp) => (
                          <li key={imp} className="flex items-start gap-2">
                            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                            <span>{imp}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {rightPanel === 'versions' && (
            <div className="mt-4 space-y-3">
              {versions.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                  <p className="text-sm font-semibold text-navy-900">No saved snapshots yet</p>
                  <p className="mt-1 text-xs text-slate-600">
                    Click <strong>Save & Snapshot</strong> in the toolbar to store a version you
                    can restore anytime.
                  </p>
                </div>
              ) : (
                versions.map((ver) => (
                  <div
                    key={ver.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5"
                  >
                    <div>
                      <p className="text-xs font-bold text-navy-900">{ver.version_label}</p>
                      <p className="text-[11px] text-slate-500">
                        Template: {ver.template_name} ·{' '}
                        {new Date(ver.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        if (ver.snapshot_json) {
                          setDraft(ver.snapshot_json);
                          setRightPanel('preview');
                          showToast({ type: 'info', title: 'Restored snapshot into editor' });
                        }
                      }}
                    >
                      Restore
                    </Button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
