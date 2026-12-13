import { useEffect } from 'react';
import { formatCurrency, formatDateTime } from '../../../shared/utils/format';
import type { BookingWithEvent } from '../types/booking.types';

interface CancelBookingModalProps {
  booking: BookingWithEvent;
  isSubmitting: boolean;
  error: string;
  onClose: () => void;
  onConfirm: () => void;
}

/**
 * Confirmation dialog shown before calling `POST /api/bookings/:id/cancel`.
 */
export function CancelBookingModal({
  booking,
  isSubmitting,
  error,
  onClose,
  onConfirm,
}: CancelBookingModalProps) {
  useEffect(() => {
    function handleKeyDown(keyboardEvent: KeyboardEvent): void {
      if (keyboardEvent.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isSubmitting, onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      onClick={() => {
        if (!isSubmitting) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cancel-booking-title"
        className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-lg"
        onClick={(clickEvent) => clickEvent.stopPropagation()}
      >
        <h2 id="cancel-booking-title" className="text-lg font-semibold text-slate-900">
          Confirm Booking Cancellation
        </h2>

        <p className="mt-2 text-sm text-slate-600">
          Are you sure you want to cancel your booking for{' '}
          <span className="font-medium text-slate-900">{booking.event.name}</span>?
        </p>

        <dl className="mt-4 space-y-1.5 rounded-md border border-slate-200 bg-slate-50 p-3 text-sm">
          <div className="flex justify-between gap-2">
            <dt className="text-slate-500">Event Date</dt>
            <dd className="font-medium text-slate-900">
              {formatDateTime(booking.event.eventDate)}
            </dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-slate-500">Tickets</dt>
            <dd className="font-medium text-slate-900">{booking.numberOfTickets}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-slate-500">Total Amount</dt>
            <dd className="font-medium text-slate-900">{formatCurrency(booking.totalAmount)}</dd>
          </div>
        </dl>

        <p className="mt-3 text-xs text-slate-500">
          This action cannot be undone. Your {booking.numberOfTickets}{' '}
          {booking.numberOfTickets === 1 ? 'seat' : 'seats'} will be returned to event availability.
        </p>

        {error ? (
          <div
            role="alert"
            className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
          >
            {error}
          </div>
        ) : null}

        <div className="mt-5 flex justify-end gap-3">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
          >
            Keep Booking
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onConfirm}
            className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Cancelling...' : 'Confirm Cancellation'}
          </button>
        </div>
      </div>
    </div>
  );
}
