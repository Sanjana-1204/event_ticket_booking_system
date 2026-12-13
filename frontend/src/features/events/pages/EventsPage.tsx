import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { isApiError } from '../../../shared/services/apiError';
import { EventCard } from '../components/EventCard';
import { eventsApi } from '../services/eventsApi';
import type { EventItem } from '../types/event.types';

interface LoadErrorState {
  message: string;
  isUnauthorized: boolean;
}

/**
 * Displays all upcoming events fetched from `GET /api/events`.
 */
export function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<LoadErrorState | null>(null);

  const loadEvents = useCallback(async (isCancelled?: () => boolean) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await eventsApi.getUpcoming();
      if (isCancelled?.()) {
        return;
      }
      setEvents(response.events);
    } catch (err) {
      if (isCancelled?.()) {
        return;
      }

      if (isApiError(err)) {
        setError({
          message: err.message,
          isUnauthorized: err.isUnauthorized,
        });
      } else {
        setError({
          message: err instanceof Error ? err.message : 'Failed to load upcoming events',
          isUnauthorized: false,
        });
      }
    } finally {
      if (!isCancelled?.()) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    void loadEvents(() => cancelled);

    return () => {
      cancelled = true;
    };
  }, [loadEvents]);

  return (
    <section aria-busy={isLoading} className="space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Upcoming Events</h1>
          <p className="mt-1 text-sm text-slate-600">
            Browse available upcoming events and seat counts.
          </p>
        </div>

        {!isLoading && !error ? (
          <p className="text-sm text-slate-500">
            {events.length} {events.length === 1 ? 'event' : 'events'}
          </p>
        ) : null}
      </div>

      {isLoading ? (
        <div role="status" aria-label="Loading upcoming events">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-52 animate-pulse rounded-lg border border-slate-200 bg-white p-5"
              >
                <div className="h-4 w-20 rounded bg-slate-200" />
                <div className="mt-4 h-5 w-3/4 rounded bg-slate-200" />
                <div className="mt-4 space-y-2">
                  <div className="h-4 w-full rounded bg-slate-100" />
                  <div className="h-4 w-5/6 rounded bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
          <span className="sr-only">Loading upcoming events...</span>
        </div>
      ) : null}

      {!isLoading && error ? (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-6 text-sm text-red-800"
        >
          <p className="font-medium">
            {error.isUnauthorized
              ? 'Please sign in to view upcoming events.'
              : 'Unable to load upcoming events.'}
          </p>
          <p className="mt-1 text-red-700">{error.message}</p>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            {error.isUnauthorized ? (
              <Link
                to="/login"
                className="rounded-md bg-slate-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-800"
              >
                Go to Login
              </Link>
            ) : null}
            <button
              type="button"
              onClick={() => void loadEvents()}
              className="rounded-md border border-red-300 bg-white px-3 py-1.5 text-sm font-medium text-red-800 hover:bg-red-100"
            >
              Try again
            </button>
          </div>
        </div>
      ) : null}

      {!isLoading && !error && events.length === 0 ? (
        <div className="rounded-lg border border-slate-200 bg-white p-8 text-center shadow-xs">
          <h2 className="text-base font-semibold text-slate-900">No upcoming events</h2>
          <p className="mt-1 text-sm text-slate-600">
            There are currently no upcoming events scheduled. Check back later.
          </p>
        </div>
      ) : null}

      {!isLoading && !error && events.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      ) : null}
    </section>
  );
}
