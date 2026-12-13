import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { isApiError } from '../../../shared/services/apiError';
import { formatCurrency, formatDateTime } from '../../../shared/utils/format';
import { bookingsApi } from '../../bookings/services/bookingsApi';
import type { Booking } from '../../bookings/types/booking.types';
import type { EventItem } from '../types/event.types';
import { calculateBookingTotal, isEventPast, isEventSoldOut } from '../utils/eventUtils';

const LOW_SEATS_THRESHOLD = 10;

interface EventDetailsModalProps {
  event: EventItem;
  onClose: () => void;
  onBookingSuccess: (eventId: string, booking: Booking) => void;
  onRefreshEvents: () => void;
}

interface BookingErrorState {
  message: string;
  isUnauthorized: boolean;
}

function parseTicketQuantity(rawValue: string): number | null {
  if (rawValue.trim() === '') {
    return null;
  }

  const parsed = Number(rawValue);
  if (!Number.isInteger(parsed) || parsed < 1) {
    return null;
  }

  return parsed;
}

function getQuantityValidationError(rawValue: string, seatsAvailable: number): string | undefined {
  const parsed = parseTicketQuantity(rawValue);

  if (parsed === null) {
    return 'Please enter a whole number of at least 1 ticket.';
  }

  if (parsed > seatsAvailable) {
    const seatLabel = seatsAvailable === 1 ? 'seat' : 'seats';
    return `Only ${seatsAvailable} ${seatLabel} available for this event.`;
  }

  return undefined;
}

/**
 * Event details dialog with ticket quantity selection, total price calculation,
 * and booking submission via `POST /api/events/:id/book`.
 */
export function EventDetailsModal({
  event,
  onClose,
  onBookingSuccess,
  onRefreshEvents,
}: EventDetailsModalProps) {
  const [quantityInput, setQuantityInput] = useState('1');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState<BookingErrorState | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  useEffect(() => {
    setQuantityInput('1');
    setBookingError(null);
    setConfirmedBooking(null);
    setIsSubmitting(false);
  }, [event.id]);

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

  const isPast = isEventPast(event.eventDate);
  const isSoldOut = isEventSoldOut(event.seatsAvailable);
  const isLimited = !isPast && !isSoldOut && event.seatsAvailable <= LOW_SEATS_THRESHOLD;
  const isBookable = !isPast && !isSoldOut;

  const parsedQuantity = parseTicketQuantity(quantityInput);
  const quantityError = isBookable
    ? getQuantityValidationError(quantityInput, event.seatsAvailable)
    : undefined;

  const previewQuantity = parsedQuantity ?? 0;
  const totalAmount = calculateBookingTotal(event.ticketPrice, previewQuantity);

  function handleStepQuantity(delta: number): void {
    const current = parsedQuantity ?? 1;
    const next = Math.max(1, Math.min(event.seatsAvailable, current + delta));
    setQuantityInput(String(next));
    setBookingError(null);
  }

  async function handleSubmit(formEvent: FormEvent<HTMLFormElement>): Promise<void> {
    formEvent.preventDefault();

    if (!isBookable || quantityError || parsedQuantity === null) {
      return;
    }

    setIsSubmitting(true);
    setBookingError(null);

    try {
      const response = await bookingsApi.create(event.id, { tickets: parsedQuantity });
      setConfirmedBooking(response.booking);
      setQuantityInput('1');
      onBookingSuccess(event.id, response.booking);
    } catch (error) {
      if (isApiError(error)) {
        const fieldDetail = error.errors?.[0]?.message;
        setBookingError({
          message: fieldDetail ?? error.message,
          isUnauthorized: error.isUnauthorized,
        });

        if (error.status === 409 || error.status === 404) {
          onRefreshEvents();
        }
      } else {
        setBookingError({
          message: error instanceof Error ? error.message : 'Unable to complete booking',
          isUnauthorized: false,
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  }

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
        aria-labelledby="event-details-title"
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-lg border border-terminal-border bg-terminal-surface p-6 shadow-2xl"
        onClick={(clickEvent) => clickEvent.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-md border border-terminal-purple/30 bg-terminal-purple/15 px-2.5 py-0.5 text-xs font-medium text-terminal-purple">
                {event.category}
              </span>
              <span className="font-mono text-xs text-terminal-muted">{event.eventCode}</span>
              {isPast ? (
                <span className="inline-flex items-center rounded-md border border-terminal-border bg-terminal-elevated px-2 py-0.5 text-xs font-medium text-terminal-muted">
                  Past Event
                </span>
              ) : isSoldOut ? (
                <span className="inline-flex items-center rounded-md border border-terminal-red/35 bg-terminal-red/10 px-2 py-0.5 text-xs font-medium text-terminal-red">
                  Sold Out
                </span>
              ) : isLimited ? (
                <span className="inline-flex items-center rounded-md border border-terminal-yellow/35 bg-terminal-yellow/10 px-2 py-0.5 text-xs font-medium text-terminal-yellow">
                  Limited Seats
                </span>
              ) : null}
            </div>

            <h2
              id="event-details-title"
              className="mt-2 text-xl font-semibold tracking-tight text-terminal-text"
            >
              {event.name}
            </h2>
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            aria-label="Close event details"
            className="rounded-md border border-terminal-border bg-terminal-elevated px-2.5 py-1 text-sm font-medium text-terminal-text hover:bg-terminal-bg disabled:opacity-50"
          >
            Close
          </button>
        </div>

        <dl className="mt-5 grid grid-cols-1 gap-3 rounded-md border border-terminal-border bg-terminal-bg p-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-terminal-muted">Venue</dt>
            <dd className="mt-0.5 font-medium text-terminal-text">{event.venue}</dd>
          </div>
          <div>
            <dt className="text-xs text-terminal-muted">Date &amp; Time</dt>
            <dd className="mt-0.5 font-medium text-terminal-text">
              {formatDateTime(event.eventDate)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-terminal-muted">Ticket Price</dt>
            <dd className="mt-0.5 font-semibold text-terminal-text">
              {formatCurrency(event.ticketPrice)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-terminal-muted">Seats Available</dt>
            <dd
              className={`mt-0.5 font-medium ${
                isPast
                  ? 'text-terminal-muted'
                  : isSoldOut
                    ? 'text-terminal-red'
                    : isLimited
                      ? 'text-terminal-yellow'
                      : 'text-terminal-green'
              }`}
            >
              {event.seatsAvailable} of {event.totalSeats} seats left
            </dd>
          </div>
        </dl>

        <div className="mt-6 border-t border-terminal-border pt-5">
          <h3 className="text-base font-semibold text-terminal-text">Book Tickets</h3>

          {confirmedBooking ? (
            <div
              role="status"
              className="mt-3 rounded-md border border-terminal-green/40 bg-terminal-green/10 p-4 text-sm text-terminal-green"
            >
              <p className="font-semibold">Booking confirmed</p>
              <p className="mt-1 text-terminal-text">
                Reserved {confirmedBooking.numberOfTickets}{' '}
                {confirmedBooking.numberOfTickets === 1 ? 'ticket' : 'tickets'} for{' '}
                {formatCurrency(confirmedBooking.totalAmount)}.
              </p>
              <p className="mt-1 text-xs text-terminal-muted">
                Booking ID: <span className="font-mono">{confirmedBooking.id}</span>
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <Link
                  to="/bookings"
                  className="rounded-md bg-terminal-blue px-3 py-1.5 text-xs font-semibold text-terminal-bg hover:opacity-90"
                >
                  View My Bookings
                </Link>
                {isBookable ? (
                  <button
                    type="button"
                    onClick={() => setConfirmedBooking(null)}
                    className="rounded-md border border-terminal-green/40 bg-terminal-elevated px-3 py-1.5 text-xs font-medium text-terminal-green hover:bg-terminal-bg"
                  >
                    Book more tickets
                  </button>
                ) : null}
              </div>
            </div>
          ) : null}

          {isPast ? (
            <div className="mt-3 rounded-md border border-terminal-border bg-terminal-bg p-4 text-sm text-terminal-muted">
              This event has already started or passed. Ticket booking is closed.
            </div>
          ) : isSoldOut ? (
            <div className="mt-3 rounded-md border border-terminal-red/40 bg-terminal-red/10 p-4 text-sm text-terminal-red">
              Sold out — no seats are currently available for this event.
            </div>
          ) : (
            <form noValidate onSubmit={handleSubmit} className="mt-4 space-y-4">
              {bookingError ? (
                <div
                  role="alert"
                  className="rounded-md border border-terminal-red/40 bg-terminal-red/10 p-3 text-sm text-terminal-red"
                >
                  <p>{bookingError.message}</p>
                  {bookingError.isUnauthorized ? (
                    <Link
                      to="/login"
                      className="mt-2 inline-block rounded-md bg-terminal-blue px-3 py-1 text-xs font-semibold text-terminal-bg hover:opacity-90"
                    >
                      Go to Login
                    </Link>
                  ) : null}
                </div>
              ) : null}

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <label
                    htmlFor="booking-quantity"
                    className="block text-sm font-medium text-terminal-text"
                  >
                    Number of Tickets
                  </label>
                  <div className="mt-1.5 flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isSubmitting || (parsedQuantity ?? 1) <= 1}
                      onClick={() => handleStepQuantity(-1)}
                      aria-label="Decrease ticket quantity"
                      className="h-9 w-9 rounded-md border border-terminal-border bg-terminal-elevated text-sm font-semibold text-terminal-text hover:bg-terminal-bg disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      -
                    </button>
                    <input
                      id="booking-quantity"
                      type="number"
                      min={1}
                      max={event.seatsAvailable}
                      step={1}
                      value={quantityInput}
                      onChange={(e) => {
                        setQuantityInput(e.target.value);
                        setBookingError(null);
                      }}
                      aria-invalid={Boolean(quantityError)}
                      className={`h-9 w-24 rounded-md border bg-terminal-elevated px-3 text-center text-sm font-medium text-terminal-text focus:outline-none focus:ring-2 ${
                        quantityError
                          ? 'border-terminal-red focus:border-terminal-red focus:ring-terminal-red/25'
                          : 'border-terminal-border focus:border-terminal-blue focus:ring-terminal-blue/25'
                      }`}
                    />
                    <button
                      type="button"
                      disabled={isSubmitting || (parsedQuantity ?? 0) >= event.seatsAvailable}
                      onClick={() => handleStepQuantity(1)}
                      aria-label="Increase ticket quantity"
                      className="h-9 w-9 rounded-md border border-terminal-border bg-terminal-elevated text-sm font-semibold text-terminal-text hover:bg-terminal-bg disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-xs text-terminal-muted">Total Price</p>
                  <p className="mt-1 text-xl font-semibold text-terminal-green">
                    {formatCurrency(totalAmount)}
                  </p>
                </div>
              </div>

              {quantityError ? (
                <p role="alert" className="text-xs font-medium text-terminal-red">
                  {quantityError}
                </p>
              ) : null}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={onClose}
                  className="rounded-md border border-terminal-border bg-terminal-elevated px-4 py-2 text-sm font-medium text-terminal-text hover:bg-terminal-bg disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || Boolean(quantityError)}
                  className="rounded-md bg-terminal-green px-4 py-2 text-sm font-semibold text-terminal-bg transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? 'Booking...' : 'Confirm Booking'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
