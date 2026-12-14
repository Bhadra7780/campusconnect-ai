import { useEffect, useRef, useState } from 'react';
import {
  Briefcase,
  Plus,
  Trash2,
  ExternalLink,
  Calendar,
  Download,
  Upload,
} from 'lucide-react';
import Button from './Button';
import {
  deleteApplication,
  fetchApplications,
  upsertApplication,
} from '../services/studentDataService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { isSafeHttpUrl } from '../utils/validators';

export const APPLICATION_STATUSES = [
  'Interested',
  'Saved',
  'Applied',
  'Assessment',
  'Interview',
  'Selected',
  'Rejected',
];

const STATUS_BADGE = {
  Interested: 'bg-slate-100 text-slate-700',
  Saved: 'bg-blue-50 text-blue-700',
  Applied: 'bg-electric-50 text-electric-700',
  Assessment: 'bg-indigo-50 text-indigo-700',
  Interview: 'bg-amber-50 text-amber-800',
  Selected: 'bg-emerald-50 text-emerald-700',
  Rejected: 'bg-rose-50 text-rose-700',
};

export default function ApplicationsTracker({ onChanged }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const importRef = useRef(null);

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('All');

  const [form, setForm] = useState({
    title: '',
    company: '',
    apply_url: '',
    deadline: '',
    status: 'Applied',
    notes: '',
  });

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const list = await fetchApplications(user);
        if (active) setApplications(list);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [user]);

  async function handleAddApplication(e) {
    e.preventDefault();
    if (!form.title.trim() || !form.company.trim()) {
      showToast({
        type: 'error',
        title: 'Title & Company required',
        message: 'Enter the role title and company name you are tracking.',
      });
      return;
    }
    if (!isSafeHttpUrl(form.apply_url)) {
      showToast({
        type: 'error',
        title: 'Invalid URL',
        message: 'Application URL must start with http:// or https://',
      });
      return;
    }

    try {
      const saved = await upsertApplication(user, form);
      setApplications((prev) => [saved, ...prev]);
      setForm({
        title: '',
        company: '',
        apply_url: '',
        deadline: '',
        status: 'Applied',
        notes: '',
      });
      if (onChanged) onChanged();
      showToast({ type: 'success', title: `Tracking: ${saved.title}` });
    } catch (err) {
      showToast({ type: 'error', title: 'Could not save', message: err?.message });
    }
  }

  async function handleStatusChange(appItem, nextStatus) {
    try {
      const updated = await upsertApplication(user, { ...appItem, status: nextStatus });
      setApplications((prev) => prev.map((a) => (a.id === appItem.id ? updated : a)));
      if (onChanged) onChanged();
      showToast({
        type: 'success',
        title: 'Status updated',
        message: `${appItem.title} → ${nextStatus}`,
      });
    } catch (err) {
      showToast({ type: 'error', title: 'Update failed', message: err?.message });
    }
  }

  async function handleDelete(appId) {
    try {
      await deleteApplication(user, appId);
      setApplications((prev) => prev.filter((a) => a.id !== appId));
      if (onChanged) onChanged();
    } catch (err) {
      showToast({ type: 'error', title: 'Delete failed', message: err?.message });
    }
  }

  function handleExportCsv() {
    const header = ['Title', 'Company', 'Status', 'Deadline', 'URL', 'Notes'];
    const rows = applications.map((a) => [
      a.title,
      a.company,
      a.status,
      a.deadline || '',
      a.apply_url || '',
      (a.notes || '').replace(/"/g, '""'),
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((cell) => `"${String(cell)}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'campusconnect-applications.csv';
    link.click();
    URL.revokeObjectURL(url);
    showToast({ type: 'success', title: 'Applications exported as CSV' });
  }

  function handleExportCalendar() {
    const datedApplications = applications.filter((application) => application.deadline);
    if (datedApplications.length === 0) {
      showToast({
        type: 'info',
        title: 'No deadlines to export',
        message: 'Add a deadline to at least one application first.',
      });
      return;
    }

    const formatIcsDate = (date) =>
      date.replace(/-/g, '') + 'T090000';

    const events = datedApplications.map((application) => [
      'BEGIN:VEVENT',
      `UID:${application.id}@campusconnectai.local`,
      `DTSTART:${formatIcsDate(application.deadline)}`,
      `SUMMARY:${String(application.title).replace(/[,\n]/g, ' ')}`,
      `DESCRIPTION:${String(application.company).replace(/[,\n]/g, ' ')} - ${String(application.notes || '').replace(/[,\n]/g, ' ')}`,
      `URL:${application.apply_url || ''}`,
      'END:VEVENT',
    ].join('\r\n'));

    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//CampusConnect AI//Application Deadlines//EN',
      ...events,
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'campusconnect-deadlines.ics';
    link.click();
    URL.revokeObjectURL(url);
    showToast({
      type: 'success',
      title: 'Deadline calendar exported',
      message: 'Open the downloaded .ics file in Google Calendar, Outlook, or Apple Calendar.',
    });
  }

  function handleImportJson(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const list = JSON.parse(String(reader.result || '[]'));
        if (!Array.isArray(list)) throw new Error('Expected JSON array');
        let added = 0;
        for (const row of list.slice(0, 25)) {
          if (row.title && row.company) {
            const saved = await upsertApplication(user, {
              title: String(row.title),
              company: String(row.company),
              apply_url: isSafeHttpUrl(row.apply_url) ? row.apply_url : '',
              deadline: row.deadline || '',
              status: APPLICATION_STATUSES.includes(row.status) ? row.status : 'Interested',
              notes: row.notes || '',
            });
            setApplications((prev) => [saved, ...prev]);
            added += 1;
          }
        }
        if (onChanged) onChanged();
        showToast({ type: 'success', title: `Imported ${added} application(s)` });
      } catch {
        showToast({
          type: 'error',
          title: 'Invalid JSON file',
          message: 'Upload an array of objects with title and company fields.',
        });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  const visibleApps =
    filterStatus === 'All'
      ? applications
      : applications.filter((a) => a.status === filterStatus);

  return (
    <div className="space-y-6">
      {/* Add External Application Form */}
      <form
        onSubmit={handleAddApplication}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-electric-600" />
            <div>
              <h2 className="font-display text-lg font-bold text-navy-900">
                Track External or Portal Application
              </h2>
              <p className="text-xs text-slate-500">
                Log jobs you applied to on company career pages, campus drives, or CampusConnect AI.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <input
              ref={importRef}
              type="file"
              accept="application/json"
              onChange={handleImportJson}
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => importRef.current?.click()}
            >
              <Upload className="h-3.5 w-3.5" />
              Import JSON
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={applications.length === 0}
              onClick={handleExportCsv}
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={applications.length === 0}
              onClick={handleExportCalendar}
            >
              <Calendar className="h-3.5 w-3.5" />
              Export Calendar
            </Button>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <input
            type="text"
            placeholder="Role Title * (e.g., SDE Intern)"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-navy-900 focus:border-electric-600 focus:outline-none"
          />
          <input
            type="text"
            placeholder="Company Name *"
            value={form.company}
            onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-navy-900 focus:border-electric-600 focus:outline-none"
          />
          <select
            aria-label="Application status"
            value={form.status}
            onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900 focus:border-electric-600 focus:outline-none"
          >
            {APPLICATION_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
          <input
            type="url"
            placeholder="Original Job URL (https://...)"
            value={form.apply_url}
            onChange={(e) => setForm((f) => ({ ...f, apply_url: e.target.value }))}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-navy-900 focus:border-electric-600 focus:outline-none"
          />
          <input
            type="date"
            aria-label="Application deadline"
            value={form.deadline}
            onChange={(e) => setForm((f) => ({ ...f, deadline: e.target.value }))}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-navy-900 focus:border-electric-600 focus:outline-none"
          />
          <input
            type="text"
            placeholder="Notes (referral, test date...)"
            value={form.notes}
            onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-navy-900 focus:border-electric-600 focus:outline-none"
          />
        </div>

        <Button type="submit" variant="primary" size="sm" className="mt-4">
          <Plus className="h-4 w-4" />
          Add Application
        </Button>
      </form>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {['All', ...APPLICATION_STATUSES].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilterStatus(st)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              filterStatus === st
                ? 'bg-navy-900 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:text-navy-900'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {/* Applications List */}
      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Loading applications...
        </div>
      ) : visibleApps.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="font-display text-base font-bold text-navy-900">
            No tracked applications {filterStatus !== 'All' ? `in "${filterStatus}"` : 'yet'}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Track any opportunity from the Jobs & Internships page or add an external application above.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleApps.map((app) => (
            <div
              key={app.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      STATUS_BADGE[app.status] || 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {app.status}
                  </span>
                  {app.deadline && (
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                      <Calendar className="h-3.5 w-3.5" />
                      Deadline: {app.deadline}
                    </span>
                  )}
                </div>
                <h3 className="font-display text-base font-bold text-navy-900">{app.title}</h3>
                <p className="text-xs font-medium text-slate-600">{app.company}</p>
                {app.notes && <p className="text-xs text-slate-500">{app.notes}</p>}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <select
                  aria-label={`Change status for ${app.title}`}
                  value={app.status}
                  onChange={(e) => handleStatusChange(app, e.target.value)}
                  className="rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-navy-900"
                >
                  {APPLICATION_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>

                {app.apply_url && isSafeHttpUrl(app.apply_url) && (
                  <a
                    href={app.apply_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-electric-600 hover:border-electric-500"
                  >
                    Link
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => handleDelete(app.id)}
                  aria-label={`Delete ${app.title}`}
                  className="rounded-xl border border-slate-200 p-2 text-slate-400 hover:border-rose-300 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
