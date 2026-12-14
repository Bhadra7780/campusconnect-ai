import PageMeta from '../components/PageMeta';

export default function PrivacyPage() {
  return (
    <>
      <PageMeta
        title="Privacy Policy — CampusConnect AI"
        description="How CampusConnect AI handles student profile, application, and contact data."
      />
      <section className="bg-navy-grid py-14 text-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-4xl font-extrabold">Privacy Policy</h1>
          <p className="mt-3 text-sm text-slate-300">Effective: December 14, 2026</p>
        </div>
      </section>
      <section className="bg-white py-14">
        <div className="mx-auto max-w-4xl space-y-8 px-4 text-sm leading-7 text-slate-700 sm:px-6 lg:px-8">
          <div>
            <h2 className="font-display text-xl font-bold text-navy-900">Information we store</h2>
            <p className="mt-2">
              CampusConnect AI stores the profile, skills, learning tasks, applications, resumes,
              roadmaps, and assessments that you create. Demo Mode stores this information in your
              browser. Live Supabase Mode stores it in PostgreSQL with user-level access controls.
            </p>
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-navy-900">AI processing</h2>
            <p className="mt-2">
              AI requests are sent only to the configured server-side provider using the information
              needed to answer the request. API keys remain on the server and must never be placed
              in browser environment variables.
            </p>
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-navy-900">Your choices</h2>
            <p className="mt-2">
              Students can update or export profile data and clear locally cached demo data. Contact
              us to request deletion or correction of information retained in live mode.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
