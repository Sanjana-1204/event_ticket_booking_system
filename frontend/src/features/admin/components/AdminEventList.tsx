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
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xs">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
            <tr>
              <th className="px-4 py-3">Event</th>
              <th className="px-4 py-3">Venue &amp; Date</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Seats</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {events.map((event) => {
              const isPast = isEventPast(event.eventDate);
              const isSoldOut = isEventSoldOut(event.seatsAvailable);
              const unavailableSeats = getUnavailableSeatsCount(event);
              const isDeleting = deletingEventId === event.id;
              const isConfirmingDelete = confirmDeleteId === event.id;

              return (
                <tr key={event.id} className="align-top">
                  <td className="px-4 py-3.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-xs text-slate-500">{event.eventCode}</span>
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                        {event.category}
                      </span>
                      {isPast ? (
                        <span className="rounded bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-700">
                          Past
                        </span>
                      ) : isSoldOut ? (
                        <span className="rounded bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700">
                          Sold out
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1 font-medium text-slate-900">{event.name}</p>
                  </td>

                  <td className="px-4 py-3.5 text-slate-700">
                    <p className="font-medium text-slate-800">{event.venue}</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {formatDateTime(event.eventDate)}
                    </p>
                  </td>

                  <td className="px-4 py-3.5 font-medium text-slate-900">
                    {formatCurrency(event.ticketPrice)}
                  </td>

                  <td className="px-4 py-3.5">
                    <p className="font-medium text-slate-900">
                      {event.seatsAvailable} / {event.totalSeats}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">{unavailableSeats} unavailable</p>
                  </td>

                  <td className="px-4 py-3.5 text-right">
                    {isConfirmingDelete ? (
                      <div className="inline-flex flex-wrap items-center justify-end gap-2">
                        <span className="text-xs font-medium text-red-700">Delete event?</span>
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => onConfirmDelete(event.id)}
                          className="rounded-md bg-red-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-60"
                        >
                          {isDeleting ? 'Deleting...' : 'Confirm'}
                        </button>
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={onCancelDelete}
                          className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="inline-flex flex-wrap items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => onEdit(event)}
                          className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={isPast}
                          title={isPast ? 'Cannot add seats to a past event' : 'Add more seats'}
                          onClick={() => onAddSeats(event)}
                          className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Add Seats
                        </button>
                        <button
                          type="button"
                          onClick={() => onRequestDelete(event.id)}
                          className="rounded-md border border-red-200 bg-white px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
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
