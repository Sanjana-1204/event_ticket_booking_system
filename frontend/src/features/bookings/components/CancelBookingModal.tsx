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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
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
        className="w-full max-w-md rounded-lg border border-terminal-border bg-terminal-surface p-6 shadow-2xl"
        onClick={(clickEvent) => clickEvent.stopPropagation()}
      >
        <h2 id="cancel-booking-title" className="text-lg font-semibold text-terminal-text">
          Confirm Booking Cancellation
        </h2>

        <p className="mt-2 text-sm text-terminal-muted">
          Are you sure you want to cancel your booking for{' '}
          <span className="font-medium text-terminal-text">{booking.event.name}</span>?
        </p>

        <dl className="mt-4 space-y-1.5 rounded-md border border-terminal-border bg-terminal-bg p-3 text-sm">
          <div className="flex justify-between gap-2">
            <dt className="text-terminal-muted">Event Date</dt>
            <dd className="font-medium text-terminal-text">
              {formatDateTime(booking.event.eventDate)}
            </dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-terminal-muted">Tickets</dt>
            <dd className="font-medium text-terminal-text">{booking.numberOfTickets}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-terminal-muted">Total Amount</dt>
            <dd className="font-medium text-terminal-text">
              {formatCurrency(booking.totalAmount)}
            </dd>
          </div>
        </dl>

        <p className="mt-3 text-xs text-terminal-yellow">
          This action cannot be undone. Your {booking.numberOfTickets}{' '}
          {booking.numberOfTickets === 1 ? 'seat' : 'seats'} will be returned to event availability.
        </p>

        {error ? (
          <div
            role="alert"
            className="mt-4 rounded-md border border-terminal-red/40 bg-terminal-red/10 px-3 py-2 text-sm text-terminal-red"
          >
            {error}
          </div>
        ) : null}

        <div className="mt-5 flex justify-end gap-3">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="rounded-md border border-terminal-border bg-terminal-elevated px-4 py-2 text-sm font-medium text-terminal-text hover:bg-terminal-bg disabled:opacity-50"
          >
            Keep Booking
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onConfirm}
            className="rounded-md bg-terminal-red px-4 py-2 text-sm font-semibold text-terminal-bg transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Cancelling...' : 'Confirm Cancellation'}
          </button>
        </div>
      </div>
    </div>
  );
}
