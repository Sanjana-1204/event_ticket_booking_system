import { formatCurrency, formatDateTime } from '../../../shared/utils/format';
import type { EventItem } from '../../events/types/event.types';
import { isEventPast, isEventSoldOut } from '../../events/utils/eventUtils';
import { getUnavailableSeatsCount } from '../utils/adminEventValidation';

interface AdminEventListProps {
  events: EventItem[];
  deletingEventId: string | null;
  confirmDeleteId: string | null;
  onEdit: (event: EventItem) => void;
  onAddSeats: (event: EventItem) => void;
  onRequestDelete: (eventId: string) => void;
  onCancelDelete: () => void;
  onConfirmDelete: (eventId: string) => void;
}

/**
 * Responsive admin management list displaying events with Edit, Add Seats, and Delete controls.
 */
export function AdminEventList({
  events,
  deletingEventId,
  confirmDeleteId,
  onEdit,
  onAddSeats,
  onRequestDelete,
  onCancelDelete,
  onConfirmDelete,
}: AdminEventListProps) {
  return (
    <div className="overflow-hidden rounded-lg border border-terminal-border bg-terminal-surface">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-terminal-border text-left text-sm">
          <thead className="bg-terminal-elevated text-xs font-semibold uppercase tracking-wide text-terminal-muted">
            <tr>
              <th className="px-4 py-3">Event</th>
              <th className="px-4 py-3">Venue &amp; Date</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Seats</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-terminal-border">
            {events.map((event) => {
              const isPast = isEventPast(event.eventDate);
              const isSoldOut = isEventSoldOut(event.seatsAvailable);
              const unavailableSeats = getUnavailableSeatsCount(event);
              const isDeleting = deletingEventId === event.id;
              const isConfirmingDelete = confirmDeleteId === event.id;

              return (
                <tr
                  key={event.id}
                  className="align-top transition-colors hover:bg-terminal-elevated/40"
                >
                  <td className="px-4 py-3.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-xs text-terminal-muted">
                        {event.eventCode}
                      </span>
                      <span className="rounded border border-terminal-purple/30 bg-terminal-purple/15 px-2 py-0.5 text-xs font-medium text-terminal-purple">
                        {event.category}
                      </span>
                      {isPast ? (
                        <span className="rounded border border-terminal-border bg-terminal-elevated px-2 py-0.5 text-xs font-medium text-terminal-muted">
                          Past
                        </span>
                      ) : isSoldOut ? (
                        <span className="rounded border border-terminal-red/35 bg-terminal-red/10 px-2 py-0.5 text-xs font-medium text-terminal-red">
                          Sold out
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1 font-medium text-terminal-text">{event.name}</p>
                  </td>

                  <td className="px-4 py-3.5 text-terminal-text">
                    <p className="font-medium text-terminal-text">{event.venue}</p>
                    <p className="mt-0.5 text-xs text-terminal-muted">
                      {formatDateTime(event.eventDate)}
                    </p>
                  </td>

                  <td className="px-4 py-3.5 font-medium text-terminal-text">
                    {formatCurrency(event.ticketPrice)}
                  </td>

                  <td className="px-4 py-3.5">
                    <p className="font-medium text-terminal-text">
                      {event.seatsAvailable} / {event.totalSeats}
                    </p>
                    <p className="mt-0.5 text-xs text-terminal-muted">
                      {unavailableSeats} unavailable
                    </p>
                  </td>

                  <td className="px-4 py-3.5 text-right">
                    {isConfirmingDelete ? (
                      <div className="inline-flex flex-wrap items-center justify-end gap-2">
                        <span className="text-xs font-medium text-terminal-red">Delete event?</span>
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => onConfirmDelete(event.id)}
                          className="rounded-md bg-terminal-red px-2.5 py-1 text-xs font-semibold text-terminal-bg hover:opacity-90 disabled:opacity-60"
                        >
                          {isDeleting ? 'Deleting...' : 'Confirm'}
                        </button>
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={onCancelDelete}
                          className="rounded-md border border-terminal-border bg-terminal-elevated px-2.5 py-1 text-xs font-medium text-terminal-text hover:bg-terminal-bg"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="inline-flex flex-wrap items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => onEdit(event)}
                          className="rounded-md border border-terminal-blue/40 bg-terminal-elevated px-2.5 py-1 text-xs font-medium text-terminal-blue hover:bg-terminal-blue/10"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={isPast}
                          title={isPast ? 'Cannot add seats to a past event' : 'Add more seats'}
                          onClick={() => onAddSeats(event)}
                          className="rounded-md border border-terminal-purple/40 bg-terminal-elevated px-2.5 py-1 text-xs font-medium text-terminal-purple hover:bg-terminal-purple/10 disabled:cursor-not-allowed disabled:border-terminal-border disabled:text-terminal-muted disabled:opacity-50"
                        >
                          Add Seats
                        </button>
                        <button
                          type="button"
                          onClick={() => onRequestDelete(event.id)}
                          className="rounded-md border border-terminal-red/40 bg-terminal-elevated px-2.5 py-1 text-xs font-medium text-terminal-red hover:bg-terminal-red/10"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
