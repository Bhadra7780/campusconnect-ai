import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Info,
  MapPin,
  Briefcase,
  Bookmark,
  CheckCircle2,
  SlidersHorizontal,
  ExternalLink,
  ShieldCheck,
  Calendar,
  AlertCircle,
  PlusCircle,
} from 'lucide-react';
import PageMeta from '../components/PageMeta';
import Button from '../components/Button';
import OpportunityCard from '../components/OpportunityCard';
import AdminOpportunitiesPanel from '../components/AdminOpportunitiesPanel';
import Modal from '../components/Modal';
import {
  fetchOpportunitiesCatalog,
  upsertApplication,
} from '../services/studentDataService';
import { APPLICATION_STATUSES } from '../components/ApplicationsTracker';
import { useAuth } from '../context/AuthContext';
import { useSavedOpportunities } from '../hooks/useSavedOpportunities';
import { useToast } from '../context/ToastContext';
import { isSafeHttpUrl } from '../utils/validators';

const LOCATIONS = ['All', 'Bengaluru', 'Hyderabad', 'Mumbai', 'Pune', 'Chennai', 'Delhi NCR'];
const TYPES = ['All', 'Internship', 'Full-Time'];
const MODES = ['All', 'Remote', 'Hybrid', 'On-site'];
const EXPERIENCE_LEVELS = ['All', 'Fresher / Student', '0–1 Year', 'Final Year'];

export default function OpportunitiesPage() {
  const { user, isAuthenticated } = useAuth();
  const [opportunities, setOpportunities] = useState([]);
  const [catalogSource, setCatalogSource] = useState('sample');
  const [loading, setLoading] = useState(true);

  const [query, setQuery] = useState('');
  const [skillFilter, setSkillFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [locationFilter, setLocationFilter] = useState('All');
  const [modeFilter, setModeFilter] = useState('All');
  const [expFilter, setExpFilter] = useState('All');
  const [savedOnly, setSavedOnly] = useState(false);

  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [selectedOpportunity, setSelectedOpportunity] = useState(null);
  const [trackStatus, setTrackStatus] = useState('Applied');

  const { savedIds, isSaved, toggleSave } = useSavedOpportunities();
  const { showToast } = useToast();

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await fetchOpportunitiesCatalog(user);
        if (active) {
          setOpportunities(res.items);
          setCatalogSource(res.source);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [user]);

  const filteredList = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sk = skillFilter.trim().toLowerCase();

    return opportunities.filter((item) => {
      if (savedOnly && !savedIds.includes(item.id)) return false;
      if (typeFilter !== 'All' && item.type !== typeFilter) return false;
      if (modeFilter !== 'All' && item.mode !== modeFilter) return false;
      if (
        expFilter !== 'All' &&
        !(item.experienceLevel || 'Fresher / Student')
          .toLowerCase()
          .includes(expFilter.toLowerCase())
      ) {
        return false;
      }
      if (
        locationFilter !== 'All' &&
        !item.location.toLowerCase().includes(locationFilter.toLowerCase())
      ) {
        return false;
      }
      if (
        sk &&
        !(item.skills || []).some((s) => s.toLowerCase().includes(sk))
      ) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.organization.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        (item.skills || []).some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [
    opportunities,
    query,
    skillFilter,
    typeFilter,
    locationFilter,
    modeFilter,
    expFilter,
    savedOnly,
    savedIds,
  ]);

  function resetFilters() {
    setQuery('');
    setSkillFilter('');
    setTypeFilter('All');
    setLocationFilter('All');
    setModeFilter('All');
    setExpFilter('All');
    setSavedOnly(false);
  }

  function handleToggleSave(item) {
    const added = toggleSave(item.id);
    showToast({
      type: added ? 'success' : 'info',
      title: added ? 'Opportunity saved' : 'Removed from saved',
      message: item.title,
    });
  }

  async function handleTrackApplication(item, statusOverride) {
    if (!isAuthenticated) {
      showToast({
        type: 'info',
        title: 'Sign in to track applications',
        message: 'Log in or launch Demo Student Mode to track statuses in your Dashboard.',
      });
      return;
    }

    try {
      await upsertApplication(user, {
        opportunity_id: item.isSample ? null : item.id,
        title: item.title,
        company: item.organization,
        apply_url: isSafeHttpUrl(item.applyUrl) ? item.applyUrl : '',
        deadline: item.deadline && item.deadline !== 'Sample Preview' ? item.deadline : '',
        status: statusOverride || trackStatus,
      });
      showToast({
        type: 'success',
        title: `Tracked as "${statusOverride || trackStatus}"`,
        message: 'View and update this anytime in Dashboard → My Applications.',
      });
    } catch (err) {
      showToast({ type: 'error', title: 'Could not track application', message: err?.message });
    }
  }

  function handleOpenOriginalLink(item) {
    if (item.isSample || !item.applyUrl || item.applyUrl.startsWith('#') || !isSafeHttpUrl(item.applyUrl)) {
      showToast({
        type: 'info',
        title: 'Sample Preview Listing',
        message:
          'This sample card has no external employer link. Add real listings via Admin Publisher or connect your Supabase database.',
      });
      return;
    }
    window.open(item.applyUrl, '_blank', 'noopener,noreferrer');
  }

  return (
    <>
      <PageMeta
        title="Jobs & Internships — CampusConnect AI"
        description="Search jobs and internships by title, location, skills, job type, and experience level, save favorites, and track applications."
      />

      <section className="bg-navy-grid border-b border-navy-800 py-14 text-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-4 sm:flex-row sm:items-end sm:px-6 lg:px-8">
          <div>
            <span className="inline-flex items-center rounded-full border border-electric-400/30 bg-electric-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-electric-400">
              Jobs & Internships Discovery
            </span>
            <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Explore Student & Fresher Opportunities
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Search by job title, filter by location, skills, job type, and experience level—save
              listings and track your 7-stage application pipeline.
            </p>
          </div>

          <Button
            variant="outlineLight"
            size="sm"
            onClick={() => setShowAdminPanel((prev) => !prev)}
            className="self-start shrink-0"
          >
            <PlusCircle className="h-4 w-4" />
            {showAdminPanel ? 'Hide Admin Publisher' : 'Admin: Add / Import Opportunity'}
          </Button>
        </div>
      </section>

      <section className="bg-slate-50 py-10 sm:py-14">
        <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
          {/* Admin / Founder Opportunity Manager */}
          {showAdminPanel && (
            <AdminOpportunitiesPanel
              onOpportunityAdded={async () => {
                const res = await fetchOpportunitiesCatalog(user);
                setOpportunities(res.items);
                setCatalogSource(res.source);
              }}
            />
          )}

          {/* Honest Verification & Source Banner */}
          <div className="flex items-start gap-3 rounded-2xl border border-blue-200 bg-white p-4 text-sm text-navy-900 shadow-xs">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-electric-600" />
            <div>
              <p className="font-semibold">
                {catalogSource === 'database'
                  ? 'Connected to Live Opportunity Database'
                  : 'Transparent Verification Policy'}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                We never invent real employer postings or scrape sites improperly. Sample cards carry
                an amber <strong>Sample Preview</strong> badge, admin-added unverified items carry{' '}
                <strong>Unverified Listing</strong>, and checked official links carry{' '}
                <strong>Verified Source</strong> with a verification date.
              </p>
            </div>
          </div>

          {/* Search + Multi-Filter Box */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by job title, company, or keyword..."
                  aria-label="Search opportunities by title"
                  className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm text-navy-900 focus:border-electric-600 focus:outline-none focus:ring-2 focus:ring-electric-500/20"
                />
              </div>

              <div className="w-full lg:w-64">
                <input
                  type="text"
                  value={skillFilter}
                  onChange={(e) => setSkillFilter(e.target.value)}
                  placeholder="Filter by skill (e.g., React, SQL)"
                  aria-label="Filter by required skill"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-navy-900 focus:border-electric-600 focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={() => setSavedOnly((prev) => !prev)}
                aria-pressed={savedOnly}
                className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition cursor-pointer ${
                  savedOnly
                    ? 'border-electric-600 bg-electric-50 text-electric-700'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Bookmark className={`h-4 w-4 ${savedOnly ? 'fill-current' : ''}`} />
                Saved ({savedIds.length})
              </button>
            </div>

            <div className="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label htmlFor="filter-type" className="block text-xs font-semibold text-slate-500">
                  Job Type
                </label>
                <select
                  id="filter-type"
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900"
                >
                  {TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="filter-location" className="block text-xs font-semibold text-slate-500">
                  Location
                </label>
                <select
                  id="filter-location"
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900"
                >
                  {LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="filter-mode" className="block text-xs font-semibold text-slate-500">
                  Work Mode
                </label>
                <select
                  id="filter-mode"
                  value={modeFilter}
                  onChange={(e) => setModeFilter(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900"
                >
                  {MODES.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="filter-exp" className="block text-xs font-semibold text-slate-500">
                  Experience Level
                </label>
                <select
                  id="filter-exp"
                  value={expFilter}
                  onChange={(e) => setExpFilter(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900"
                >
                  {EXPERIENCE_LEVELS.map((ex) => (
                    <option key={ex} value={ex}>
                      {ex}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Showing {filteredList.length} of {opportunities.length} listings
              </span>
              <button
                type="button"
                onClick={resetFilters}
                className="font-semibold text-electric-600 hover:underline cursor-pointer"
              >
                Reset all filters
              </button>
            </div>
          </div>

          {/* Results or Loading/Empty State */}
          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
              Loading opportunities...
            </div>
          ) : filteredList.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredList.map((item) => (
                <OpportunityCard
                  key={item.id}
                  opportunity={item}
                  isSaved={isSaved(item.id)}
                  onToggleSave={handleToggleSave}
                  onSelect={(opp) => {
                    setTrackStatus('Applied');
                    setSelectedOpportunity(opp);
                  }}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <p className="font-display text-lg font-bold text-navy-900">
                No opportunities match your current filters
              </p>
              <p className="mt-1.5 text-sm text-slate-600">
                {savedOnly
                  ? 'You have not saved any matching opportunities yet.'
                  : 'Try clearing a filter or searching for a broader role/skill.'}
              </p>
              <Button variant="primary" size="sm" className="mt-5" onClick={resetFilters}>
                Reset Filters
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* Full Opportunity Details + Application Tracking Modal */}
      <Modal
        isOpen={Boolean(selectedOpportunity)}
        onClose={() => setSelectedOpportunity(null)}
        title={selectedOpportunity?.title || 'Opportunity Details'}
      >
        {selectedOpportunity && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {selectedOpportunity.isSample ? (
                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">
                  Sample Preview
                </span>
              ) : selectedOpportunity.isVerified ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Verified Source
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                  <AlertCircle className="h-3.5 w-3.5" />
                  Unverified Listing
                </span>
              )}
              <span className="rounded-full bg-electric-50 px-2.5 py-0.5 text-xs font-semibold text-electric-700">
                {selectedOpportunity.type}
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-slate-600">
                <MapPin className="h-3.5 w-3.5" />
                {selectedOpportunity.location} ({selectedOpportunity.mode})
              </span>
            </div>

            <div>
              <p className="text-sm font-bold text-navy-900">
                {selectedOpportunity.organization}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {selectedOpportunity.summary}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
              <div>
                <span className="text-slate-500">Experience: </span>
                <strong className="text-navy-900">
                  {selectedOpportunity.experienceLevel || 'Fresher / Student'}
                </strong>
              </div>
              <div>
                <span className="text-slate-500">Compensation: </span>
                <strong className="text-navy-900">
                  {selectedOpportunity.compensation || 'Not listed'}
                </strong>
              </div>
              <div className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                <span>Deadline: {selectedOpportunity.deadline || 'Open / Rolling'}</span>
              </div>
              <div>
                <span className="text-slate-500">Source: </span>
                <strong className="text-navy-900">
                  {selectedOpportunity.sourceName || (selectedOpportunity.isSample ? 'Sample Data' : 'Admin Curated')}
                </strong>
              </div>
              {selectedOpportunity.verifiedAt && (
                <div className="col-span-2 text-emerald-700">
                  Last Verified: {new Date(selectedOpportunity.verifiedAt).toLocaleDateString()}
                </div>
              )}
            </div>

            {selectedOpportunity.responsibilities?.length > 0 && (
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Key Responsibilities
                </h4>
                <ul className="mt-2 space-y-1.5">
                  {selectedOpportunity.responsibilities.map((resp) => (
                    <li key={resp} className="flex items-start gap-2 text-xs text-slate-700">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-electric-600" />
                      <span>{resp}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
              <span className="font-semibold text-navy-900">Eligibility: </span>
              {selectedOpportunity.eligibility || 'See official application link.'}
            </div>

            {/* Track Application Status */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-200 bg-electric-50/70 p-3">
              <span className="text-xs font-semibold text-navy-900">Track in Dashboard:</span>
              <div className="flex items-center gap-2">
                <select
                  aria-label="Track status"
                  value={trackStatus}
                  onChange={(e) => setTrackStatus(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-navy-900"
                >
                  {APPLICATION_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <Button
                  variant="navy"
                  size="sm"
                  onClick={() => handleTrackApplication(selectedOpportunity, trackStatus)}
                >
                  Save Status
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleToggleSave(selectedOpportunity)}
              >
                <Bookmark
                  className={`h-4 w-4 ${
                    isSaved(selectedOpportunity.id) ? 'fill-current text-electric-600' : ''
                  }`}
                />
                {isSaved(selectedOpportunity.id) ? 'Saved' : 'Save'}
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => handleOpenOriginalLink(selectedOpportunity)}
              >
                Open Original Link
                <ExternalLink className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
