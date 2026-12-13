import type { DecimalValue } from '../../../shared/types/common';
import type { SearchEventsParams } from '../types/event.types';

export interface EventFilterValues {
  name: string;
  venue: string;
  category: string;
  startDate: string;
  endDate: string;
  minPrice: string;
  maxPrice: string;
}

export const INITIAL_EVENT_FILTERS: EventFilterValues = {
  name: '',
  venue: '',
  category: '',
  startDate: '',
  endDate: '',
  minPrice: '',
  maxPrice: '',
};

/**
 * Returns true if the event's scheduled start time is in the past or right now.
 */
export function isEventPast(eventDate: string, nowMs: number = Date.now()): boolean {
  const timestamp = new Date(eventDate).getTime();
  return !Number.isNaN(timestamp) && timestamp <= nowMs;
}

/**
 * Returns true if no seats remain for booking.
 */
export function isEventSoldOut(seatsAvailable: number): boolean {
  return seatsAvailable <= 0;
}

/**
 * Computes booking total in integer cents to match backend `booking.service.ts` math.
 */
export function calculateBookingTotal(ticketPrice: DecimalValue, quantity: number): number {
  const numericPrice = typeof ticketPrice === 'number' ? ticketPrice : Number(ticketPrice);

  if (!Number.isFinite(numericPrice) || !Number.isFinite(quantity) || quantity <= 0) {
    return 0;
  }

  const priceInCents = Math.round(numericPrice * 100);
  return (priceInCents * quantity) / 100;
}

/**
 * Returns true when at least one search filter has a non-empty value.
 */
export function hasActiveFilters(filters: EventFilterValues): boolean {
  return Object.values(filters).some((value) => value.trim() !== '');
}

/**
 * Validates filter values and converts them to `GET /api/events/search` query params.
 */
export function buildSearchParams(filters: EventFilterValues): {
  params?: SearchEventsParams;
  error?: string;
} {
  const params: SearchEventsParams = {};

  if (filters.name.trim()) {
    params.name = filters.name.trim();
  }

  if (filters.venue.trim()) {
    params.venue = filters.venue.trim();
  }

  if (filters.category.trim()) {
    params.category = filters.category.trim();
  }

  let parsedMinPrice: number | undefined;
  let parsedMaxPrice: number | undefined;

  if (filters.minPrice.trim() !== '') {
    parsedMinPrice = Number(filters.minPrice);
    if (!Number.isFinite(parsedMinPrice) || parsedMinPrice < 0) {
      return { error: 'Minimum price must be a non-negative number.' };
    }
    params.minPrice = parsedMinPrice;
  }

  if (filters.maxPrice.trim() !== '') {
    parsedMaxPrice = Number(filters.maxPrice);
    if (!Number.isFinite(parsedMaxPrice) || parsedMaxPrice < 0) {
      return { error: 'Maximum price must be a non-negative number.' };
    }
    params.maxPrice = parsedMaxPrice;
  }

  if (
    parsedMinPrice !== undefined &&
    parsedMaxPrice !== undefined &&
    parsedMinPrice > parsedMaxPrice
  ) {
    return { error: 'Maximum price must be greater than or equal to minimum price.' };
  }

  let parsedStartDate: Date | undefined;
  let parsedEndDate: Date | undefined;

  if (filters.startDate.trim() !== '') {
    parsedStartDate = new Date(`${filters.startDate}T00:00:00`);
    if (Number.isNaN(parsedStartDate.getTime())) {
      return { error: 'Start date must be a valid date.' };
    }
    params.startDate = parsedStartDate.toISOString();
  }

  if (filters.endDate.trim() !== '') {
    parsedEndDate = new Date(`${filters.endDate}T23:59:59.999`);
    if (Number.isNaN(parsedEndDate.getTime())) {
      return { error: 'End date must be a valid date.' };
    }
    params.endDate = parsedEndDate.toISOString();
  }

  if (parsedStartDate && parsedEndDate && parsedStartDate.getTime() > parsedEndDate.getTime()) {
    return { error: 'End date must be greater than or equal to start date.' };
  }

  return { params };
}
