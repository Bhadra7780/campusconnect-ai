import { ArrowLeft } from 'lucide-react';
import PageMeta from '../components/PageMeta';
import Button from '../components/Button';

export default function NotFoundPage() {
  return (
    <>
      <PageMeta
        title="Page Not Found — CampusConnect AI"
        description="The page you are looking for could not be found."
      />
      <section className="py-24 text-center">
        <div className="mx-auto max-w-md px-4">
          <p className="font-display text-sm font-bold uppercase tracking-wider text-electric-600">
            404 Error
          </p>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-navy-900">
            Page not found
          </h1>
          <p className="mt-3 text-sm text-slate-600">
            The route you visited does not exist yet. Head back to the CampusConnect AI homepage.
          </p>
          <Button variant="primary" to="/" className="mt-6">
            <ArrowLeft className="h-4 w-4" />
            Return Home
          </Button>
        </div>
      </section>
    </>
  );
}
