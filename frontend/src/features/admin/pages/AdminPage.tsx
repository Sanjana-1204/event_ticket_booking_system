import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { isApiError } from '../../../shared/services/apiError';
import { useAuth } from '../../auth/hooks/useAuth';
import { eventsApi } from '../../events/services/eventsApi';
import type { EventItem } from '../../events/types/event.types';
import { AddSeatsModal } from '../components/AddSeatsModal';
import { AdminEventFormModal } from '../components/AdminEventFormModal';
import { AdminEventList } from '../components/AdminEventList';

type FormModalState =
  { open: false } | { open: true; mode: 'create' } | { open: true; mode: 'edit'; event: EventItem };

function sortByEventDateAsc(items: EventItem[]): EventItem[] {
  return [...items].sort(
    (a, b) => new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime(),
  );
}

/**
 * Admin event management page (`/admin`) gated to authenticated `ADMIN` users.
 */
export function AdminPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const [events, setEvents] = useState<EventItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const [formModal, setFormModal] = useState<FormModalState>({ open: false });
  const [addSeatsTarget, setAddSeatsTarget] = useState<EventItem | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingEventId, setDeletingEventId] = useState<string | null>(null);

  const loadEvents = useCallback(async (isCancelled?: () => boolean) => {
    setIsLoading(true);
    setLoadError('');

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
      setLoadError(isApiError(err) || err instanceof Error ? err.message : 'Failed to load events');
    } finally {
      if (!isCancelled?.()) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!isAdmin) {
      return;
    }

    let cancelled = false;
    void loadEvents(() => cancelled);

    return () => {
      cancelled = true;
    };
  }, [isAdmin, loadEvents]);

  if (!user) {
    return (
      <section className="mx-auto max-w-lg rounded-lg border border-terminal-border bg-terminal-surface p-6">
        <h1 className="text-xl font-semibold tracking-tight text-terminal-text">
          Authentication Required
        </h1>
        <p className="mt-2 text-sm text-terminal-muted">
          Please sign in with an administrator account to manage events.
        </p>
        <Link
          to="/login"
          className="mt-4 inline-block rounded-md bg-terminal-blue px-4 py-2 text-sm font-semibold text-terminal-bg hover:opacity-90"
        >
          Go to Login
        </Link>
      </section>
    );
  }

  if (!isAdmin) {
    return (
      <section className="mx-auto max-w-lg rounded-lg border border-terminal-red/40 bg-terminal-red/10 p-6">
        <h1 className="text-xl font-semibold tracking-tight text-terminal-red">Not Authorized</h1>
        <p className="mt-2 text-sm text-terminal-text/90">
          Administrator privileges are required to create, update, delete, or add seats to events.
        </p>
        <Link
          to="/events"
          className="mt-4 inline-block rounded-md bg-terminal-blue px-4 py-2 text-sm font-semibold text-terminal-bg hover:opacity-90"
        >
          Back to Events
        </Link>
      </section>
    );
  }

  function handleEventSaved(savedEvent: EventItem, mode: 'create' | 'edit'): void {
    setFormModal({ open: false });
    setActionError('');

    if (mode === 'create') {
      setEvents((prev) => sortByEventDateAsc([...prev, savedEvent]));
      setStatusMessage(`Created event "${savedEvent.name}" (${savedEvent.eventCode}).`);
    } else {
      setEvents((prev) =>
        sortByEventDateAsc(prev.map((item) => (item.id === savedEvent.id ? savedEvent : item))),
      );
      setStatusMessage(`Updated event "${savedEvent.name}".`);
    }
  }

  function handleSeatsAdded(updatedEvent: EventItem): void {
    setAddSeatsTarget(null);
    setActionError('');
    setEvents((prev) => prev.map((item) => (item.id === updatedEvent.id ? updatedEvent : item)));
    setStatusMessage(
      `Updated seat capacity for "${updatedEvent.name}" (${updatedEvent.seatsAvailable} available / ${updatedEvent.totalSeats} total).`,
    );
  }

  async function handleConfirmDelete(eventId: string): Promise<void> {
    setDeletingEventId(eventId);
    setActionError('');
    setStatusMessage('');

    try {
      const response = await eventsApi.remove(eventId);
      setEvents((prev) => prev.filter((item) => item.id !== eventId));
      setConfirmDeleteId(null);
      setStatusMessage(response.message);
    } catch (err) {
      setActionError(
        isApiError(err) || err instanceof Error ? err.message : 'Failed to delete event',
      );
      setConfirmDeleteId(null);
    } finally {
      setDeletingEventId(null);
    }
  }

  return (
    <section aria-busy={isLoading} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-terminal-text">
            Admin Event Management
          </h1>
          <p className="mt-1 text-sm text-terminal-muted">
            Create, edit, soft-delete, and add seats to upcoming events.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setActionError('');
            setStatusMessage('');
            setFormModal({ open: true, mode: 'create' });
          }}
          className="rounded-md bg-terminal-green px-4 py-2 text-sm font-semibold text-terminal-bg transition-opacity hover:opacity-90"
        >
          + Create Event
        </button>
      </div>

      {statusMessage ? (
        <div
          role="status"
          className="flex items-center justify-between gap-4 rounded-md border border-terminal-green/40 bg-terminal-green/10 px-4 py-2.5 text-sm text-terminal-green"
        >
          <span>{statusMessage}</span>
          <button
            type="button"
            onClick={() => setStatusMessage('')}
            className="text-xs font-medium text-terminal-green hover:underline"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      {actionError ? (
        <div
          role="alert"
          className="flex items-center justify-between gap-4 rounded-md border border-terminal-red/40 bg-terminal-red/10 px-4 py-2.5 text-sm text-terminal-red"
        >
          <span>{actionError}</span>
          <button
            type="button"
            onClick={() => setActionError('')}
            className="text-xs font-medium text-terminal-red hover:underline"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      {isLoading ? (
        <div
          role="status"
          className="rounded-lg border border-terminal-border bg-terminal-surface p-6 text-sm text-terminal-muted"
        >
          Loading events...
        </div>
      ) : null}

      {!isLoading && loadError ? (
        <div
          role="alert"
          className="rounded-lg border border-terminal-red/40 bg-terminal-red/10 p-6 text-sm text-terminal-red"
        >
          <p className="font-medium">Unable to load events.</p>
          <p className="mt-1 text-terminal-text/90">{loadError}</p>
          <button
            type="button"
            onClick={() => void loadEvents()}
            className="mt-4 rounded-md border border-terminal-red/40 bg-terminal-elevated px-3 py-1.5 text-sm font-medium text-terminal-red hover:bg-terminal-bg"
          >
            Try again
          </button>
        </div>
      ) : null}

      {!isLoading && !loadError && events.length === 0 ? (
        <div className="rounded-lg border border-terminal-border bg-terminal-surface p-8 text-center">
          <h2 className="text-base font-semibold text-terminal-text">No upcoming events</h2>
          <p className="mt-1 text-sm text-terminal-muted">
            Create your first event to start accepting bookings.
          </p>
        </div>
      ) : null}

      {!isLoading && !loadError && events.length > 0 ? (
        <AdminEventList
          events={events}
          deletingEventId={deletingEventId}
          confirmDeleteId={confirmDeleteId}
          onEdit={(event) => {
            setActionError('');
            setStatusMessage('');
            setConfirmDeleteId(null);
            setFormModal({ open: true, mode: 'edit', event });
          }}
          onAddSeats={(event) => {
            setActionError('');
            setStatusMessage('');
            setConfirmDeleteId(null);
            setAddSeatsTarget(event);
          }}
          onRequestDelete={(eventId) => {
            setActionError('');
            setConfirmDeleteId(eventId);
          }}
          onCancelDelete={() => setConfirmDeleteId(null)}
          onConfirmDelete={(eventId) => void handleConfirmDelete(eventId)}
        />
      ) : null}

      {formModal.open ? (
        <AdminEventFormModal
          mode={formModal.mode}
          event={formModal.mode === 'edit' ? formModal.event : undefined}
          onClose={() => setFormModal({ open: false })}
          onSaved={handleEventSaved}
        />
      ) : null}

      {addSeatsTarget ? (
        <AddSeatsModal
          event={addSeatsTarget}
          onClose={() => setAddSeatsTarget(null)}
          onUpdated={handleSeatsAdded}
        />
      ) : null}
    </section>
  );
}
