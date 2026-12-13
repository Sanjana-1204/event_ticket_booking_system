import { formatCurrency, formatDateTime } from '../../../shared/utils/format';
import type { EventItem } from '../types/event.types';
import { isEventPast, isEventSoldOut } from '../utils/eventUtils';

interface EventCardProps {
  event: EventItem;
  onSelect?: (event: EventItem) => void;
}

/**
 * Displays summary details for a single event and an optional trigger to open its details view.
 */
export function EventCard({ event, onSelect }: EventCardProps) {
  const isPast = isEventPast(event.eventDate);
  const isSoldOut = isEventSoldOut(event.seatsAvailable);

  const availabilityText = isPast
    ? 'Event ended'
    : isSoldOut
      ? '0 seats left (Sold out)'
      : `${event.seatsAvailable} seats available`;

  const availabilityColor = isPast
    ? 'text-slate-500'
    : isSoldOut
      ? 'text-red-600'
      : 'text-emerald-700';

  return (
    <article className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-5 shadow-xs">
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
              {event.category}
            </span>
            {isPast ? (
              <span className="inline-flex items-center rounded-md bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-700">
                Past
              </span>
            ) : isSoldOut ? (
              <span className="inline-flex items-center rounded-md bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700">
                Sold out
              </span>
            ) : null}
          </div>
          <span className="text-xs font-medium text-slate-500">{event.eventCode}</span>
        </div>

        <h2 className="mt-3 text-lg font-semibold tracking-tight text-slate-900">{event.name}</h2>

        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex items-start justify-between gap-3">
            <dt className="text-slate-500">Venue</dt>
            <dd className="text-right font-medium text-slate-800">{event.venue}</dd>
          </div>
          <div className="flex items-start justify-between gap-3">
            <dt className="text-slate-500">Date &amp; Time</dt>
            <dd className="text-right font-medium text-slate-800">
              {formatDateTime(event.eventDate)}
            </dd>
          </div>
        </dl>
      </div>

      <div className="mt-5 border-t border-slate-100 pt-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500">Ticket Price</p>
            <p className="text-base font-semibold text-slate-900">
              {formatCurrency(event.ticketPrice)}
            </p>
          </div>

          <div className="text-right">
            <p className="text-xs text-slate-500">Availability</p>
            <p className={`text-sm font-medium ${availabilityColor}`}>{availabilityText}</p>
          </div>
        </div>

        {onSelect ? (
          <button
            type="button"
            onClick={() => onSelect(event)}
            className="mt-4 w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50"
          >
            {isPast || isSoldOut ? 'View Details' : 'View Details & Book'}
          </button>
        ) : null}
      </div>
    </article>
  );
}
