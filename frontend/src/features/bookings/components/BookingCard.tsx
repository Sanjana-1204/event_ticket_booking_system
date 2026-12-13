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
    <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
              {booking.event.category}
            </span>
            <span className="font-mono text-xs text-slate-500">{booking.event.eventCode}</span>
            {booking.event.deletedAt ? (
              <span className="rounded bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800">
                Event removed
              </span>
            ) : null}
          </div>

          <h2 className="mt-2 text-lg font-semibold tracking-tight text-slate-900">
            {booking.event.name}
          </h2>
        </div>

        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            isConfirmed ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-200 text-slate-700'
          }`}
        >
          {booking.status}
        </span>
      </div>

      <dl className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 text-sm sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <dt className="text-xs text-slate-500">Venue</dt>
          <dd className="mt-0.5 font-medium text-slate-900">{booking.event.venue}</dd>
        </div>

        <div>
          <dt className="text-xs text-slate-500">Event Date</dt>
          <dd className="mt-0.5 font-medium text-slate-900">
            {formatDateTime(booking.event.eventDate)}
          </dd>
        </div>

        <div>
          <dt className="text-xs text-slate-500">Tickets</dt>
          <dd className="mt-0.5 font-medium text-slate-900">
            {booking.numberOfTickets} {booking.numberOfTickets === 1 ? 'ticket' : 'tickets'}
          </dd>
        </div>

        <div>
          <dt className="text-xs text-slate-500">Total Amount</dt>
          <dd className="mt-0.5 font-semibold text-slate-900">
            {formatCurrency(booking.totalAmount)}
          </dd>
        </div>

        <div>
          <dt className="text-xs text-slate-500">Booking Date</dt>
          <dd className="mt-0.5 font-medium text-slate-900">{formatDateTime(booking.createdAt)}</dd>
        </div>
      </dl>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <div className="text-xs text-slate-500">
          {booking.cancelledAt ? (
            <span>Cancelled on {formatDateTime(booking.cancelledAt)}</span>
          ) : eligibility.reason ? (
            <span>{eligibility.reason}</span>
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
            className="rounded-md border border-red-200 bg-white px-3 py-1.5 text-sm font-medium text-red-700 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-400 disabled:hover:bg-white"
          >
            Cancel Booking
          </button>
        ) : null}
      </div>
    </article>
  );
}
