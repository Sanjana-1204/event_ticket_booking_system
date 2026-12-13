import { Link } from 'react-router-dom';

/**
 * Fallback page displayed when a user navigates to an undefined route.
 */
export function NotFoundPage() {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-xs">
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Page not found</h1>
      <p className="mt-2 text-sm text-slate-600">
        The requested route does not exist. Return to the events page to continue browsing.
      </p>
      <Link
        to="/events"
        className="mt-4 inline-block rounded-md bg-slate-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-800"
      >
        Go to Events
      </Link>
    </section>
  );
}
