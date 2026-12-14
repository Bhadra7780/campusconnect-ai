import PageMeta from '../components/PageMeta';

export default function TermsPage() {
  return (
    <>
      <PageMeta
        title="Terms of Use — CampusConnect AI"
        description="Terms governing use of CampusConnect AI career tools and opportunity listings."
      />
      <section className="bg-navy-grid py-14 text-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-4xl font-extrabold">Terms of Use</h1>
          <p className="mt-3 text-sm text-slate-300">Effective: December 14, 2026</p>
        </div>
      </section>
      <section className="bg-white py-14">
        <div className="mx-auto max-w-4xl space-y-8 px-4 text-sm leading-7 text-slate-700 sm:px-6 lg:px-8">
          <div>
            <h2 className="font-display text-xl font-bold text-navy-900">Career guidance</h2>
            <p className="mt-2">
              Roadmaps, skill reports, resume feedback, mentor responses, and interview coaching are
              guidance tools. They do not guarantee employment, selection, admission, salary, or the
              accuracy of a third-party opportunity.
            </p>
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-navy-900">Opportunity listings</h2>
            <p className="mt-2">
              Verify employer identity, eligibility, deadlines, compensation, and application terms
              with the original source before sharing personal or financial information.
            </p>
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-navy-900">Responsible use</h2>
            <p className="mt-2">
              Do not misuse the platform, submit false opportunity listings, attempt unauthorized
              access, or upload content that violates another person's rights.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
