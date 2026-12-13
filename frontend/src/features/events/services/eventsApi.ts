import { apiDelete, apiGet, apiPost, apiPut } from '../../../shared/services/apiClient';
import type { MessageResponse } from '../../../shared/types/common';
import type {
  AddSeatsPayload,
  CreateEventPayload,
  EventResponse,
  EventsListResponse,
  SearchEventsParams,
  UpdateEventPayload,
} from '../types/event.types';

function cleanSearchParams(params: SearchEventsParams): Record<string, string | number> {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== ''),
  ) as Record<string, string | number>;
}

/**
 * Events API endpoints (`/api/events/*`).
 */
export const eventsApi = {
  getUpcoming(): Promise<EventsListResponse> {
    return apiGet<EventsListResponse>('/events');
  },

  search(params: SearchEventsParams): Promise<EventsListResponse> {
    return apiGet<EventsListResponse>('/events/search', {
      params: cleanSearchParams(params),
    });
  },

  create(payload: CreateEventPayload): Promise<EventResponse> {
    return apiPost<EventResponse, CreateEventPayload>('/events', payload);
  },

  update(eventId: string, payload: UpdateEventPayload): Promise<EventResponse> {
    return apiPut<EventResponse, UpdateEventPayload>(`/events/${eventId}`, payload);
  },

  remove(eventId: string): Promise<MessageResponse> {
    return apiDelete<MessageResponse>(`/events/${eventId}`);
  },

  addSeats(eventId: string, payload: AddSeatsPayload): Promise<EventResponse> {
    return apiPost<EventResponse, AddSeatsPayload>(`/events/${eventId}/add-seats`, payload);
  },
};
