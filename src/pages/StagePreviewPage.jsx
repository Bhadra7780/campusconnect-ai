import { ArrowLeft, CheckCircle2, Layers } from 'lucide-react';
import PageMeta from '../components/PageMeta';
import Button from '../components/Button';

export default function StagePreviewPage({
  title,
  stageLabel = 'Next Build Milestone',
  description,
  plannedItems = [],
}) {
  return (
    <>
      <PageMeta
        title={`${title} — CampusConnect AI`}
        description={description}
      />

      <section className="bg-slate-50 py-16 sm:py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-electric-50 px-3 py-1 text-xs font-semibold text-electric-700">
              <Layers className="h-3.5 w-3.5" />
              {stageLabel}
            </span>

            <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
              {title}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              {description}
            </p>

            {plannedItems.length > 0 && (
              <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-5">
                <h2 className="font-display text-sm font-bold uppercase tracking-wider text-navy-900">
                  Planned in This Page Build
                </h2>
                <ul className="mt-3 space-y-2.5">
                  {plannedItems.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-slate-700"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-electric-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-8 flex flex-wrap gap-3">
              <Button variant="primary" to="/">
                <ArrowLeft className="h-4 w-4" />
                Back to Home Page
              </Button>
              <Button variant="outline" to="/#ai-preview">
                Try Interactive AI Preview
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
