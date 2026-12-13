import { formatCurrency, formatDateTime } from '../../../shared/utils/format';
import type { EventItem } from '../types/event.types';

interface EventCardProps {
  event: EventItem;
}

/**
 * Displays summary details for a single upcoming event.
 */
export function EventCard({ event }: EventCardProps) {
  const isSoldOut = event.seatsAvailable <= 0;

  return (
    <article className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-5 shadow-xs">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
            {event.category}
          </span>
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

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <div>
          <p className="text-xs text-slate-500">Ticket Price</p>
          <p className="text-base font-semibold text-slate-900">
            {formatCurrency(event.ticketPrice)}
          </p>
        </div>

        <div className="text-right">
          <p className="text-xs text-slate-500">Availability</p>
          <p className={`text-sm font-medium ${isSoldOut ? 'text-red-600' : 'text-emerald-700'}`}>
            {isSoldOut ? '0 seats left (Sold out)' : `${event.seatsAvailable} seats available`}
          </p>
        </div>
      </div>
    </article>
  );
}
