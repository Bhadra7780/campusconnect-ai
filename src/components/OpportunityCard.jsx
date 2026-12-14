import {
  Bookmark,
  MapPin,
  Briefcase,
  ArrowUpRight,
  Info,
  ShieldCheck,
  AlertCircle,
  Calendar,
} from 'lucide-react';

export default function OpportunityCard({
  opportunity,
  isSaved,
  onToggleSave,
  onSelect,
}) {
  const isSample = Boolean(opportunity.isSample);
  const isVerified = !isSample && Boolean(opportunity.isVerified);

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-electric-400/60 hover:shadow-md">
      <div>
        {/* Top Row: Verification & Type Badges + Save */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {isSample ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200">
                <Info className="h-3 w-3" />
                Sample Preview
              </span>
            ) : isVerified ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                <ShieldCheck className="h-3 w-3" />
                Verified Source
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                <AlertCircle className="h-3 w-3" />
                Unverified Listing
              </span>
            )}
            <span className="rounded-full bg-electric-50 px-2.5 py-0.5 text-[11px] font-semibold text-electric-700">
              {opportunity.type}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onToggleSave(opportunity)}
            aria-label={
              isSaved
                ? `Remove ${opportunity.title} from saved`
                : `Save ${opportunity.title}`
            }
            aria-pressed={isSaved}
            className={`rounded-lg border p-2 transition cursor-pointer ${
              isSaved
                ? 'border-electric-600 bg-electric-50 text-electric-600'
                : 'border-slate-200 text-slate-400 hover:border-slate-300 hover:text-navy-900'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Title & Org */}
        <h3 className="mt-3 font-display text-lg font-bold text-navy-900 group-hover:text-electric-600 transition-colors">
          {opportunity.title}
        </h3>
        <p className="mt-1 text-sm font-medium text-slate-600">
          {opportunity.organization}
        </p>

        {/* Meta Info */}
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-slate-400" />
            {opportunity.location}
          </span>
          <span className="inline-flex items-center gap-1">
            <Briefcase className="h-3.5 w-3.5 text-slate-400" />
            {opportunity.mode}
          </span>
          {opportunity.deadline && (
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              {opportunity.deadline}
            </span>
          )}
        </div>

        <p className="mt-3 text-sm leading-relaxed text-slate-600 line-clamp-2">
          {opportunity.summary}
        </p>

        {/* Skills */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {(opportunity.skills || []).map((skill) => (
            <span
              key={skill}
              className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>

      {/* Footer Action */}
      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <span className="text-xs font-medium text-slate-500">
          {opportunity.compensation || 'Compensation not listed'}
        </span>
        <button
          type="button"
          onClick={() => onSelect(opportunity)}
          className="inline-flex items-center gap-1 text-sm font-semibold text-electric-600 transition hover:text-electric-700 cursor-pointer"
        >
          View details
          <ArrowUpRight className="h-4 w-4" />
        </button>
      </div>
    </article>
  );
}
