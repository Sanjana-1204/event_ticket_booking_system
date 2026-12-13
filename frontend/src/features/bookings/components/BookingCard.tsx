import { formatCurrency, formatDateTime } from '../../../shared/utils/format';
import type { BookingWithEvent } from '../types/booking.types';
import { getCancellationEligibility } from '../utils/bookingUtils';

interface BookingCardProps {
  booking: BookingWithEvent;
  onRequestCancel: (booking: BookingWithEvent) => void;
}

/**
 * Displays a single booking entry with event details, totals, status, and cancellation action.
 */
export function BookingCard({ booking, onRequestCancel }: BookingCardProps) {
  const isConfirmed = booking.status === 'CONFIRMED';
  const eligibility = getCancellationEligibility(booking);

  return (
    <article className="rounded-lg border border-terminal-border bg-terminal-surface p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded border border-terminal-purple/30 bg-terminal-purple/15 px-2 py-0.5 text-xs font-medium text-terminal-purple">
              {booking.event.category}
            </span>
            <span className="font-mono text-xs text-terminal-muted">{booking.event.eventCode}</span>
            {booking.event.deletedAt ? (
              <span className="rounded border border-terminal-yellow/35 bg-terminal-yellow/10 px-2 py-0.5 text-xs font-medium text-terminal-yellow">
                Event removed
              </span>
            ) : null}
          </div>

          <h2 className="mt-2 text-lg font-semibold tracking-tight text-terminal-text">
            {booking.event.name}
          </h2>
        </div>

        <span
          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
            isConfirmed
              ? 'border-terminal-green/35 bg-terminal-green/10 text-terminal-green'
              : 'border-terminal-red/35 bg-terminal-red/10 text-terminal-red'
          }`}
        >
          {booking.status}
        </span>
      </div>

      <dl className="mt-4 grid grid-cols-1 gap-3 border-t border-terminal-border pt-4 text-sm sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <dt className="text-xs text-terminal-muted">Venue</dt>
          <dd className="mt-0.5 font-medium text-terminal-text">{booking.event.venue}</dd>
        </div>

        <div>
          <dt className="text-xs text-terminal-muted">Event Date</dt>
          <dd className="mt-0.5 font-medium text-terminal-text">
            {formatDateTime(booking.event.eventDate)}
          </dd>
        </div>

        <div>
          <dt className="text-xs text-terminal-muted">Tickets</dt>
          <dd className="mt-0.5 font-medium text-terminal-text">
            {booking.numberOfTickets} {booking.numberOfTickets === 1 ? 'ticket' : 'tickets'}
          </dd>
        </div>

        <div>
          <dt className="text-xs text-terminal-muted">Total Amount</dt>
          <dd className="mt-0.5 font-semibold text-terminal-green">
            {formatCurrency(booking.totalAmount)}
          </dd>
        </div>

        <div>
          <dt className="text-xs text-terminal-muted">Booking Date</dt>
          <dd className="mt-0.5 font-medium text-terminal-text">
            {formatDateTime(booking.createdAt)}
          </dd>
        </div>
      </dl>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-terminal-border pt-4">
        <div className="text-xs text-terminal-muted">
          {booking.cancelledAt ? (
            <span>Cancelled on {formatDateTime(booking.cancelledAt)}</span>
          ) : eligibility.reason ? (
            <span className="text-terminal-yellow">{eligibility.reason}</span>
          ) : (
            <span>Eligible for cancellation (more than 24 hours before event)</span>
          )}
        </div>

        {isConfirmed ? (
          <button
            type="button"
            disabled={!eligibility.canCancel}
            title={eligibility.reason}
            onClick={() => onRequestCancel(booking)}
            className="rounded-md border border-terminal-red/40 bg-terminal-elevated px-3 py-1.5 text-sm font-medium text-terminal-red transition-colors hover:bg-terminal-red/10 disabled:cursor-not-allowed disabled:border-terminal-border disabled:text-terminal-muted disabled:hover:bg-terminal-elevated"
          >
            Cancel Booking
          </button>
        ) : null}
      </div>
    </article>
  );
}
