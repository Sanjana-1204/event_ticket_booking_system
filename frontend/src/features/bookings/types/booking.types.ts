import type { DecimalValue } from '../../../shared/types/common';

export type BookingStatus = 'CONFIRMED' | 'CANCELLED';

/**
 * Booking record returned by `POST /api/events/:id/book` and `POST /api/bookings/:id/cancel`.
 */
export interface Booking {
  id: string;
  userId: string;
  eventId: string;
  numberOfTickets: number;
  totalAmount: DecimalValue;
  status: BookingStatus;
  createdAt: string;
  cancelledAt: string | null;
}

/**
 * Embedded event summary returned with `GET /api/bookings/me`.
 */
export interface BookingEventSummary {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  ticketPrice: DecimalValue;
  eventDate: string;
  deletedAt: string | null;
}

export interface BookingWithEvent extends Booking {
  event: BookingEventSummary;
}

export interface CreateBookingPayload {
  tickets: number;
}

export interface BookingResponse {
  booking: Booking;
}

export interface BookingsListResponse {
  bookings: BookingWithEvent[];
}
