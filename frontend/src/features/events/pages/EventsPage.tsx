import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { isApiError } from '../../../shared/services/apiError';
import type { Booking } from '../../bookings/types/booking.types';
import { EventCard } from '../components/EventCard';
import { EventDetailsModal } from '../components/EventDetailsModal';
import { EventFilters } from '../components/EventFilters';
import { eventsApi } from '../services/eventsApi';
import type { EventItem, SearchEventsParams } from '../types/event.types';
import {
  INITIAL_EVENT_FILTERS,
  buildSearchParams,
  type EventFilterValues,
} from '../utils/eventUtils';

interface LoadErrorState {
  message: string;
  isUnauthorized: boolean;
}

/**
 * Displays upcoming events with search/filter controls, an event details view,
 * and ticket booking via the existing backend APIs.
 */
export function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [filters, setFilters] = useState<EventFilterValues>(INITIAL_EVENT_FILTERS);
  const [activeSearchParams, setActiveSearchParams] = useState<SearchEventsParams | null>(null);
  const [filterValidationError, setFilterValidationError] = useState('');
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<LoadErrorState | null>(null);

  const fetchEvents = useCallback(
    async (searchParams: SearchEventsParams | null, isCancelled?: () => boolean) => {
      setIsLoading(true);
      setError(null);

      try {
        const response = searchParams
          ? await eventsApi.search(searchParams)
          : await eventsApi.getUpcoming();

        if (isCancelled?.()) {
          return;
        }

        setEvents(response.events);
        setSelectedEvent((currentSelected) => {
          if (!currentSelected) {
            return null;
          }
          return response.events.find((item) => item.id === currentSelected.id) ?? currentSelected;
        });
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
    },
    [],
  );

  useEffect(() => {
    let cancelled = false;
    void fetchEvents(activeSearchParams, () => cancelled);

    return () => {
      cancelled = true;
    };
  }, [activeSearchParams, fetchEvents]);

  function handleFilterChange(field: keyof EventFilterValues, value: string): void {
    setFilters((prev) => ({ ...prev, [field]: value }));
    if (filterValidationError) {
      setFilterValidationError('');
    }
  }

  function handleApplyFilters(): void {
    const result = buildSearchParams(filters);
    if (result.error) {
      setFilterValidationError(result.error);
      return;
    }

    setFilterValidationError('');
    const params = result.params ?? {};
    const nextSearchParams = Object.keys(params).length > 0 ? params : null;

    if (nextSearchParams === null && activeSearchParams === null) {
      void fetchEvents(null);
      return;
    }

    setActiveSearchParams(nextSearchParams);
  }

  function handleClearFilters(): void {
    setFilters(INITIAL_EVENT_FILTERS);
    setFilterValidationError('');

    if (activeSearchParams === null) {
      void fetchEvents(null);
      return;
    }

    setActiveSearchParams(null);
  }

  function handleBookingSuccess(eventId: string, booking: Booking): void {
    const decrementSeats = (item: EventItem): EventItem =>
      item.id === eventId
        ? {
            ...item,
            seatsAvailable: Math.max(0, item.seatsAvailable - booking.numberOfTickets),
          }
        : item;

    setEvents((prev) => prev.map(decrementSeats));
    setSelectedEvent((prev) => (prev ? decrementSeats(prev) : null));
  }

  const isSearchActive = activeSearchParams !== null;

  return (
    <section aria-busy={isLoading} className="space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-terminal-text">
            Upcoming Events
          </h1>
          <p className="mt-1 text-sm text-terminal-muted">
            Browse, filter, and book tickets for upcoming events.
          </p>
        </div>

        {!isLoading && !error ? (
          <p className="text-sm text-terminal-muted">
            {events.length} {events.length === 1 ? 'event' : 'events'}
            {isSearchActive ? ' matching filters' : ''}
          </p>
        ) : null}
      </div>

      <EventFilters
        filters={filters}
        validationError={filterValidationError}
        isLoading={isLoading}
        isSearchActive={isSearchActive}
        onFilterChange={handleFilterChange}
        onSubmit={handleApplyFilters}
        onClear={handleClearFilters}
      />

      {isLoading ? (
        <div role="status" aria-label="Loading upcoming events">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-60 animate-pulse rounded-lg border border-terminal-border bg-terminal-surface p-5"
              >
                <div className="h-4 w-20 rounded bg-terminal-elevated" />
                <div className="mt-4 h-5 w-3/4 rounded bg-terminal-elevated" />
                <div className="mt-4 space-y-2">
                  <div className="h-4 w-full rounded bg-terminal-elevated/70" />
                  <div className="h-4 w-5/6 rounded bg-terminal-elevated/70" />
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
          className="rounded-lg border border-terminal-red/40 bg-terminal-red/10 p-6 text-sm text-terminal-red"
        >
          <p className="font-medium">
            {error.isUnauthorized
              ? 'Please sign in to view upcoming events.'
              : 'Unable to load upcoming events.'}
          </p>
          <p className="mt-1 text-terminal-text/90">{error.message}</p>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            {error.isUnauthorized ? (
              <Link
                to="/login"
                className="rounded-md bg-terminal-blue px-3 py-1.5 text-sm font-semibold text-terminal-bg hover:opacity-90"
              >
                Go to Login
              </Link>
            ) : null}
            <button
              type="button"
              onClick={() => void fetchEvents(activeSearchParams)}
              className="rounded-md border border-terminal-red/40 bg-terminal-elevated px-3 py-1.5 text-sm font-medium text-terminal-red hover:bg-terminal-bg"
            >
              Try again
            </button>
          </div>
        </div>
      ) : null}

      {!isLoading && !error && events.length === 0 ? (
        <div className="rounded-lg border border-terminal-border bg-terminal-surface p-8 text-center">
          <h2 className="text-base font-semibold text-terminal-text">
            {isSearchActive ? 'No matching events found' : 'No upcoming events'}
          </h2>
          <p className="mt-1 text-sm text-terminal-muted">
            {isSearchActive
              ? 'Try adjusting or clearing your search filters.'
              : 'There are currently no upcoming events scheduled. Check back later.'}
          </p>
          {isSearchActive ? (
            <button
              type="button"
              onClick={handleClearFilters}
              className="mt-4 rounded-md border border-terminal-border bg-terminal-elevated px-4 py-1.5 text-sm font-medium text-terminal-text hover:bg-terminal-bg"
            >
              Clear filters
            </button>
          ) : null}
        </div>
      ) : null}

      {!isLoading && !error && events.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event.id} event={event} onSelect={setSelectedEvent} />
          ))}
        </div>
      ) : null}

      {selectedEvent ? (
        <EventDetailsModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onBookingSuccess={handleBookingSuccess}
          onRefreshEvents={() => void fetchEvents(activeSearchParams)}
        />
      ) : null}
    </section>
  );
}
