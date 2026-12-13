import { apiGet, apiPost } from '../../../shared/services/apiClient';
import type {
  BookingResponse,
  BookingsListResponse,
  CreateBookingPayload,
} from '../types/booking.types';

/**
 * Bookings API endpoints (`/api/bookings/*` and `/api/events/:id/book`).
 */
export const bookingsApi = {
  create(eventId: string, payload: CreateBookingPayload): Promise<BookingResponse> {
    return apiPost<BookingResponse, CreateBookingPayload>(`/events/${eventId}/book`, payload);
  },

  getMine(): Promise<BookingsListResponse> {
    return apiGet<BookingsListResponse>('/bookings/me');
  },

  cancel(bookingId: string): Promise<BookingResponse> {
    return apiPost<BookingResponse>(`/bookings/${bookingId}/cancel`);
  },
};
