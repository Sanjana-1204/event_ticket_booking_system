import type { BookingWithEvent } from '../types/booking.types';

const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

export interface CancellationEligibility {
  canCancel: boolean;
  reason?: string;
}

/**
 * Evaluates whether a booking satisfies backend cancellation rules in `booking.service.ts`:
 * - status must be `CONFIRMED`
 * - event must not have started or passed
 * - event must be at least 24 hours away
 */
export function getCancellationEligibility(
  booking: BookingWithEvent,
  nowMs: number = Date.now(),
): CancellationEligibility {
  if (booking.status !== 'CONFIRMED') {
    return {
      canCancel: false,
      reason: 'This booking has already been cancelled.',
    };
  }

  const eventTimestamp = new Date(booking.event.eventDate).getTime();

  if (Number.isNaN(eventTimestamp)) {
    return {
      canCancel: false,
      reason: 'Event date is unavailable.',
    };
  }

  const timeUntilEventMs = eventTimestamp - nowMs;

  if (timeUntilEventMs <= 0) {
    return {
      canCancel: false,
      reason: 'Cannot cancel bookings for an event that has already started or passed.',
    };
  }

  if (timeUntilEventMs < TWENTY_FOUR_HOURS_MS) {
    return {
      canCancel: false,
      reason: 'Cannot cancel within 24 hours of the event start time.',
    };
  }

  return { canCancel: true };
}
