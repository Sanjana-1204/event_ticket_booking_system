import type { DecimalValue } from '../../../shared/types/common';

/**
 * Event record returned by `/api/events/*` endpoints.
 */
export interface EventItem {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  ticketPrice: DecimalValue;
  totalSeats: number;
  seatsAvailable: number;
  eventDate: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface EventsListResponse {
  events: EventItem[];
}

export interface EventResponse {
  event: EventItem;
}

export interface SearchEventsParams {
  name?: string;
  venue?: string;
  category?: string;
  startDate?: string;
  endDate?: string;
  minPrice?: number;
  maxPrice?: number;
}

export interface CreateEventPayload {
  name: string;
  venue: string;
  category: string;
  eventDate: string;
  ticketPrice: number;
  totalSeats?: number;
  seatsAvailable?: number;
}

export interface UpdateEventPayload {
  eventCode?: string;
  name?: string;
  venue?: string;
  category?: string;
  eventDate?: string;
  ticketPrice?: number;
  totalSeats?: number;
  seatsAvailable?: number;
}

export interface AddSeatsPayload {
  seats: number;
}
