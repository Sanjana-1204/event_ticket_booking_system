import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { isApiError } from '../../../shared/services/apiError';
import { useAuth } from '../../auth/hooks/useAuth';
import { BookingCard } from '../components/BookingCard';
import { CancelBookingModal } from '../components/CancelBookingModal';
import { bookingsApi } from '../services/bookingsApi';
import type { BookingWithEvent } from '../types/booking.types';

interface LoadErrorState {
  message: string;
  isUnauthorized: boolean;
}

/**
 * Displays the logged-in user's booking history (`GET /api/bookings/me`)
 * and supports cancelling eligible bookings (`POST /api/bookings/:id/cancel`).
 */
export function BookingsPage() {
  const { user } = useAuth();

  const [bookings, setBookings] = useState<BookingWithEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<LoadErrorState | null>(null);
  const [cancelTarget, setCancelTarget] = useState<BookingWithEvent | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelError, setCancelError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const loadBookings = useCallback(async (isCancelled?: () => boolean) => {
    setIsLoading(true);
    setLoadError(null);

    try {
      const response = await bookingsApi.getMine();
      if (isCancelled?.()) {
        return;
      }
      setBookings(response.bookings);
    } catch (err) {
      if (isCancelled?.()) {
        return;
      }

      if (isApiError(err)) {
        setLoadError({
          message: err.message,
          isUnauthorized: err.isUnauthorized,
        });
      } else {
        setLoadError({
          message: err instanceof Error ? err.message : 'Failed to load bookings',
          isUnauthorized: false,
        });
      }
    } finally {
      if (!isCancelled?.()) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    void loadBookings(() => cancelled);

    return () => {
      cancelled = true;
    };
  }, [user?.id, loadBookings]);

  async function handleConfirmCancel(): Promise<void> {
    if (!cancelTarget) {
      return;
    }

    setIsCancelling(true);
    setCancelError('');

    try {
      const response = await bookingsApi.cancel(cancelTarget.id);
      const updatedBooking = response.booking;

      // Merge updated status/cancelledAt while preserving the nested `event` summary.
      setBookings((prev) =>
        prev.map((item) =>
          item.id === updatedBooking.id
            ? {
                ...item,
                ...updatedBooking,
              }
            : item,
        ),
      );

      const releasedSeats = cancelTarget.numberOfTickets;
      const seatLabel = releasedSeats === 1 ? 'seat' : 'seats';
      setStatusMessage(
        `Booking for "${cancelTarget.event.name}" has been cancelled. ${releasedSeats} ${seatLabel} returned to event availability.`,
      );
      setCancelTarget(null);
    } catch (err) {
      if (isApiError(err)) {
        setCancelError(err.message);
        if (err.status === 400 || err.status === 404) {
          void loadBookings();
        }
      } else {
        setCancelError(err instanceof Error ? err.message : 'Failed to cancel booking');
      }
    } finally {
      setIsCancelling(false);
    }
  }

  return (
    <section aria-busy={isLoading} className="space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-terminal-text">My Bookings</h1>
          <p className="mt-1 text-sm text-terminal-muted">
            {user
              ? `Viewing booking history for ${user.name}.`
              : 'View your ticket reservations and manage eligible cancellations.'}
          </p>
        </div>

        {!isLoading && !loadError ? (
          <p className="text-sm text-terminal-muted">
            {bookings.length} {bookings.length === 1 ? 'booking' : 'bookings'}
          </p>
        ) : null}
      </div>

      {statusMessage ? (
        <div
          role="status"
          className="flex items-center justify-between gap-4 rounded-md border border-terminal-green/40 bg-terminal-green/10 px-4 py-2.5 text-sm text-terminal-green"
        >
          <span>{statusMessage}</span>
          <button
            type="button"
            onClick={() => setStatusMessage('')}
            className="text-xs font-medium text-terminal-green hover:underline"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      {isLoading ? (
        <div role="status" aria-label="Loading bookings" className="space-y-4">
          {[1, 2].map((item) => (
            <div
              key={item}
              className="h-44 animate-pulse rounded-lg border border-terminal-border bg-terminal-surface p-5"
            >
              <div className="h-4 w-24 rounded bg-terminal-elevated" />
              <div className="mt-3 h-5 w-1/2 rounded bg-terminal-elevated" />
              <div className="mt-5 h-10 w-full rounded bg-terminal-elevated/70" />
            </div>
          ))}
          <span className="sr-only">Loading bookings...</span>
        </div>
      ) : null}

      {!isLoading && loadError ? (
        <div
          role="alert"
          className="rounded-lg border border-terminal-red/40 bg-terminal-red/10 p-6 text-sm text-terminal-red"
        >
          <p className="font-medium">
            {loadError.isUnauthorized
              ? 'Please sign in to view your bookings.'
              : 'Unable to load your bookings.'}
          </p>
          <p className="mt-1 text-terminal-text/90">{loadError.message}</p>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            {loadError.isUnauthorized ? (
              <Link
                to="/login"
                className="rounded-md bg-terminal-blue px-3 py-1.5 text-sm font-semibold text-terminal-bg hover:opacity-90"
              >
                Go to Login
              </Link>
            ) : null}
            <button
              type="button"
              onClick={() => void loadBookings()}
              className="rounded-md border border-terminal-red/40 bg-terminal-elevated px-3 py-1.5 text-sm font-medium text-terminal-red hover:bg-terminal-bg"
            >
              Try again
            </button>
          </div>
        </div>
      ) : null}

      {!isLoading && !loadError && bookings.length === 0 ? (
        <div className="rounded-lg border border-terminal-border bg-terminal-surface p-8 text-center">
          <h2 className="text-base font-semibold text-terminal-text">No bookings yet</h2>
          <p className="mt-1 text-sm text-terminal-muted">
            You have not booked any event tickets yet. Browse upcoming events to reserve seats.
          </p>
          <Link
            to="/events"
            className="mt-4 inline-block rounded-md bg-terminal-blue px-4 py-2 text-sm font-semibold text-terminal-bg hover:opacity-90"
          >
            Browse Events
          </Link>
        </div>
      ) : null}

      {!isLoading && !loadError && bookings.length > 0 ? (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              onRequestCancel={(selectedBooking) => {
                setCancelError('');
                setStatusMessage('');
                setCancelTarget(selectedBooking);
              }}
            />
          ))}
        </div>
      ) : null}

      {cancelTarget ? (
        <CancelBookingModal
          booking={cancelTarget}
          isSubmitting={isCancelling}
          error={cancelError}
          onClose={() => {
            setCancelTarget(null);
            setCancelError('');
          }}
          onConfirm={() => void handleConfirmCancel()}
        />
      ) : null}
    </section>
  );
}
