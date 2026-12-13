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
      <section className="mx-auto max-w-lg rounded-lg border border-slate-200 bg-white p-6 shadow-xs">
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">
          Authentication Required
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Please sign in with an administrator account to manage events.
        </p>
        <Link
          to="/login"
          className="mt-4 inline-block rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          Go to Login
        </Link>
      </section>
    );
  }

  if (!isAdmin) {
    return (
      <section className="mx-auto max-w-lg rounded-lg border border-red-200 bg-red-50 p-6 shadow-xs">
        <h1 className="text-xl font-semibold tracking-tight text-red-900">Not Authorized</h1>
        <p className="mt-2 text-sm text-red-800">
          Administrator privileges are required to create, update, delete, or add seats to events.
        </p>
        <Link
          to="/events"
          className="mt-4 inline-block rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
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
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Admin Event Management
          </h1>
          <p className="mt-1 text-sm text-slate-600">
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
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800"
        >
          + Create Event
        </button>
      </div>

      {statusMessage ? (
        <div
          role="status"
          className="flex items-center justify-between gap-4 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900"
        >
          <span>{statusMessage}</span>
          <button
            type="button"
            onClick={() => setStatusMessage('')}
            className="text-xs font-medium text-emerald-800 hover:underline"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      {actionError ? (
        <div
          role="alert"
          className="flex items-center justify-between gap-4 rounded-md border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-800"
        >
          <span>{actionError}</span>
          <button
            type="button"
            onClick={() => setActionError('')}
            className="text-xs font-medium text-red-700 hover:underline"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      {isLoading ? (
        <div
          role="status"
          className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-600"
        >
          Loading events...
        </div>
      ) : null}

      {!isLoading && loadError ? (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-6 text-sm text-red-800"
        >
          <p className="font-medium">Unable to load events.</p>
          <p className="mt-1">{loadError}</p>
          <button
            type="button"
            onClick={() => void loadEvents()}
            className="mt-4 rounded-md border border-red-300 bg-white px-3 py-1.5 text-sm font-medium text-red-800 hover:bg-red-100"
          >
            Try again
          </button>
        </div>
      ) : null}

      {!isLoading && !loadError && events.length === 0 ? (
        <div className="rounded-lg border border-slate-200 bg-white p-8 text-center shadow-xs">
          <h2 className="text-base font-semibold text-slate-900">No upcoming events</h2>
          <p className="mt-1 text-sm text-slate-600">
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
