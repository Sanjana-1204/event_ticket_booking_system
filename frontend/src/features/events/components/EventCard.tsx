import { formatCurrency, formatDateTime } from '../../../shared/utils/format';
import type { EventItem } from '../types/event.types';
import { isEventPast, isEventSoldOut } from '../utils/eventUtils';

const LOW_SEATS_THRESHOLD = 10;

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
  const isLimited = !isPast && !isSoldOut && event.seatsAvailable <= LOW_SEATS_THRESHOLD;

  const availabilityText = isPast
    ? 'Event ended'
    : isSoldOut
      ? '0 seats left (Sold out)'
      : `${event.seatsAvailable} seats available`;

  const availabilityColor = isPast
    ? 'text-terminal-muted'
    : isSoldOut
      ? 'text-terminal-red'
      : isLimited
        ? 'text-terminal-yellow'
        : 'text-terminal-green';

  return (
    <article className="flex flex-col justify-between rounded-lg border border-terminal-border bg-terminal-surface p-5">
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center rounded-md border border-terminal-purple/30 bg-terminal-purple/15 px-2.5 py-0.5 text-xs font-medium text-terminal-purple">
              {event.category}
            </span>
            {isPast ? (
              <span className="inline-flex items-center rounded-md border border-terminal-border bg-terminal-elevated px-2 py-0.5 text-xs font-medium text-terminal-muted">
                Past
              </span>
            ) : isSoldOut ? (
              <span className="inline-flex items-center rounded-md border border-terminal-red/35 bg-terminal-red/10 px-2 py-0.5 text-xs font-medium text-terminal-red">
                Sold out
              </span>
            ) : isLimited ? (
              <span className="inline-flex items-center rounded-md border border-terminal-yellow/35 bg-terminal-yellow/10 px-2 py-0.5 text-xs font-medium text-terminal-yellow">
                Limited seats
              </span>
            ) : null}
          </div>
          <span className="font-mono text-xs text-terminal-muted">{event.eventCode}</span>
        </div>

        <h2 className="mt-3 text-lg font-semibold tracking-tight text-terminal-text">
          {event.name}
        </h2>

        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex items-start justify-between gap-3">
            <dt className="text-terminal-muted">Venue</dt>
            <dd className="text-right font-medium text-terminal-text">{event.venue}</dd>
          </div>
          <div className="flex items-start justify-between gap-3">
            <dt className="text-terminal-muted">Date &amp; Time</dt>
            <dd className="text-right font-medium text-terminal-text">
              {formatDateTime(event.eventDate)}
            </dd>
          </div>
        </dl>
      </div>

      <div className="mt-5 border-t border-terminal-border pt-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-terminal-muted">Ticket Price</p>
            <p className="text-base font-semibold text-terminal-text">
              {formatCurrency(event.ticketPrice)}
            </p>
          </div>

          <div className="text-right">
            <p className="text-xs text-terminal-muted">Availability</p>
            <p className={`text-sm font-medium ${availabilityColor}`}>{availabilityText}</p>
          </div>
        </div>

        {onSelect ? (
          <button
            type="button"
            onClick={() => onSelect(event)}
            className={`mt-4 w-full rounded-md px-3 py-1.5 text-sm font-semibold transition-opacity hover:opacity-90 ${
              isPast || isSoldOut
                ? 'border border-terminal-border bg-terminal-elevated text-terminal-text hover:bg-terminal-bg'
                : 'bg-terminal-green text-terminal-bg'
            }`}
          >
            {isPast || isSoldOut ? 'View Details' : 'View Details & Book'}
          </button>
        ) : null}
      </div>
    </article>
  );
}
