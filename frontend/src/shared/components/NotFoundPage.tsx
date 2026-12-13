import { Link } from 'react-router-dom';

/**
 * Fallback page displayed when a user navigates to an undefined route.
 */
export function NotFoundPage() {
  return (
    <section className="rounded-lg border border-terminal-border bg-terminal-surface p-6">
      <h1 className="text-2xl font-semibold tracking-tight text-terminal-text">Page not found</h1>
      <p className="mt-2 text-sm text-terminal-muted">
        The requested route does not exist. Return to the events page to continue browsing.
      </p>
      <Link
        to="/events"
        className="mt-4 inline-block rounded-md bg-terminal-blue px-3.5 py-1.5 text-sm font-semibold text-terminal-bg transition-opacity hover:opacity-90"
      >
        Go to Events
      </Link>
    </section>
  );
}
