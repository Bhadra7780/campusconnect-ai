import { useRef, useState } from 'react';
import { ShieldCheck, Plus, Upload, Info } from 'lucide-react';
import Button from './Button';
import { addOpportunityRecord } from '../services/studentDataService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { isSafeHttpUrl } from '../utils/validators';

export default function AdminOpportunitiesPanel({ onOpportunityAdded }) {
  const { user, profile, isSupabaseConfigured } = useAuth();
  const { showToast } = useToast();
  const bulkImportRef = useRef(null);

  const [form, setForm] = useState({
    title: '',
    organization: '',
    location: '',
    mode: 'Remote',
    type: 'Internship',
    roleCategory: 'Software Engineering',
    experienceLevel: 'Fresher / Student',
    compensation: '',
    skillsText: '',
    eligibility: '',
    deadline: '',
    sourceName: 'Official Company Careers',
    sourceUrl: '',
    applyUrl: '',
    summary: '',
    isVerified: false,
  });
  const [submitting, setSubmitting] = useState(false);

  const isAdmin = !isSupabaseConfigured || profile?.role === 'admin';

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim() || !form.organization.trim() || !form.location.trim()) {
      showToast({
        type: 'error',
        title: 'Missing required fields',
        message: 'Title, Company, and Location are required.',
      });
      return;
    }
    if (!form.applyUrl.trim() || !isSafeHttpUrl(form.applyUrl) || !isSafeHttpUrl(form.sourceUrl)) {
      showToast({
        type: 'error',
        title: 'Valid URL required',
        message: 'Original application & source URLs must start with https:// or http://',
      });
      return;
    }

    setSubmitting(true);
    try {
      const created = await addOpportunityRecord(user, {
        ...form,
        skills: form.skillsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      setForm({
        title: '',
        organization: '',
        location: '',
        mode: 'Remote',
        type: 'Internship',
        roleCategory: 'Software Engineering',
        experienceLevel: 'Fresher / Student',
        compensation: '',
        skillsText: '',
        eligibility: '',
        deadline: '',
        sourceName: 'Official Company Careers',
        sourceUrl: '',
        applyUrl: '',
        summary: '',
        isVerified: false,
      });
      if (onOpportunityAdded) onOpportunityAdded(created);
      showToast({
        type: 'success',
        title: 'Opportunity added',
        message: created.is_verified || created.isVerified ? 'Marked as Verified Source.' : 'Marked as Unverified Listing.',
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Could not add opportunity',
        message: err?.message || 'Only admin accounts can insert into the live opportunities table.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  function handleBulkImport(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const rows = JSON.parse(String(reader.result || '[]'));
        if (!Array.isArray(rows)) throw new Error('Expected JSON array');
        let addedCount = 0;
        for (const item of rows.slice(0, 20)) {
          if (item.title && item.organization && isSafeHttpUrl(item.applyUrl) && item.applyUrl) {
            const created = await addOpportunityRecord(user, {
              title: String(item.title),
              organization: String(item.organization),
              location: String(item.location || 'India'),
              mode: item.mode || 'Remote',
              type: item.type || 'Internship',
              roleCategory: item.roleCategory || 'Software Engineering',
              experienceLevel: item.experienceLevel || 'Fresher / Student',
              compensation: item.compensation || '',
              skills: Array.isArray(item.skills) ? item.skills : [],
              eligibility: item.eligibility || '',
              deadline: item.deadline || '',
              sourceName: item.sourceName || 'Imported Listing',
              sourceUrl: item.sourceUrl || item.applyUrl,
              applyUrl: item.applyUrl,
              summary: String(item.summary || `${item.title} at ${item.organization}`),
              isVerified: Boolean(item.isVerified),
            });
            if (onOpportunityAdded) onOpportunityAdded(created);
            addedCount += 1;
          }
        }
        showToast({ type: 'success', title: `Imported ${addedCount} opportunity listing(s)` });
      } catch {
        showToast({
          type: 'error',
          title: 'Import failed',
          message: 'Upload a valid JSON array of opportunities with title, organization, and applyUrl.',
        });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  if (!isAdmin) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-5 text-xs text-slate-600">
        Admin Opportunity Management is restricted to accounts with <code className="rounded bg-slate-100 px-1">role = 'admin'</code> in PostgreSQL.
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-electric-600" />
          <div>
            <h3 className="font-display text-lg font-bold text-navy-900">
              Admin Opportunity Publisher
            </h3>
            <p className="text-xs text-slate-500">
              Add real verified or unverified listings with original source URLs (never auto-scraped).
            </p>
          </div>
        </div>

        <div>
          <input
            ref={bulkImportRef}
            type="file"
            accept="application/json"
            onChange={handleBulkImport}
            className="hidden"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => bulkImportRef.current?.click()}
          >
            <Upload className="h-3.5 w-3.5" />
            Bulk Import JSON
          </Button>
        </div>
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-blue-200 bg-electric-50/70 p-3 text-xs text-navy-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-electric-600" />
        <span>
          Only check <strong>Verified Source</strong> after you have manually opened and confirmed the official employer link.
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <input
          type="text"
          placeholder="Job / Internship Title *"
          value={form.title}
          onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          type="text"
          placeholder="Company Name *"
          value={form.organization}
          onChange={(e) => setForm((f) => ({ ...f, organization: e.target.value }))}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          type="text"
          placeholder="Location * (e.g., Bengaluru, India)"
          value={form.location}
          onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
        />
        <select
          aria-label="Job type"
          value={form.type}
          onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="Internship">Internship</option>
          <option value="Full-Time">Full-Time</option>
        </select>
        <select
          aria-label="Work mode"
          value={form.mode}
          onChange={(e) => setForm((f) => ({ ...f, mode: e.target.value }))}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="Remote">Remote</option>
          <option value="Hybrid">Hybrid</option>
          <option value="On-site">On-site</option>
        </select>
        <select
          aria-label="Experience level"
          value={form.experienceLevel}
          onChange={(e) => setForm((f) => ({ ...f, experienceLevel: e.target.value }))}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option>Fresher / Student</option>
          <option>0–1 Year</option>
          <option>Final Year</option>
        </select>
        <input
          type="text"
          placeholder="Stipend / Salary (optional)"
          value={form.compensation}
          onChange={(e) => setForm((f) => ({ ...f, compensation: e.target.value }))}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          type="text"
          placeholder="Required Skills (comma-separated)"
          value={form.skillsText}
          onChange={(e) => setForm((f) => ({ ...f, skillsText: e.target.value }))}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          type="date"
          aria-label="Deadline"
          value={form.deadline}
          onChange={(e) => setForm((f) => ({ ...f, deadline: e.target.value }))}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          type="url"
          placeholder="Original Application URL * (https://...)"
          value={form.applyUrl}
          onChange={(e) => setForm((f) => ({ ...f, applyUrl: e.target.value }))}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          type="url"
          placeholder="Original Source URL (https://...)"
          value={form.sourceUrl}
          onChange={(e) => setForm((f) => ({ ...f, sourceUrl: e.target.value }))}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          type="text"
          placeholder="Source Name (e.g., Company Careers)"
          value={form.sourceName}
          onChange={(e) => setForm((f) => ({ ...f, sourceName: e.target.value }))}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
        />
      </div>

      <input
        type="text"
        placeholder="Eligibility (e.g., 2026/2027 B.Tech CSE/IT students)"
        value={form.eligibility}
        onChange={(e) => setForm((f) => ({ ...f, eligibility: e.target.value }))}
        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
      />

      <textarea
        rows={2}
        placeholder="Role summary..."
        value={form.summary}
        onChange={(e) => setForm((f) => ({ ...f, summary: e.target.value }))}
        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="inline-flex items-center gap-2 text-xs font-semibold text-navy-900 cursor-pointer">
          <input
            type="checkbox"
            checked={form.isVerified}
            onChange={(e) => setForm((f) => ({ ...f, isVerified: e.target.checked }))}
            className="h-4 w-4 rounded border-slate-300 text-electric-600"
          />
          Verified Source (checked original URL today)
        </label>

        <Button type="submit" variant="primary" size="md" disabled={submitting}>
          <Plus className="h-4 w-4" />
          {submitting ? 'Publishing...' : 'Publish Opportunity'}
        </Button>
      </div>
    </form>
  );
}
