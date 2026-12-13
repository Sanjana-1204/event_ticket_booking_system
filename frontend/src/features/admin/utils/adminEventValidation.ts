import { isApiError } from '../../../shared/services/apiError';
import type {
  CreateEventPayload,
  EventItem,
  UpdateEventPayload,
} from '../../events/types/event.types';
import { isEventPast } from '../../events/utils/eventUtils';

export type AdminEventFieldName =
  | 'eventCode'
  | 'name'
  | 'venue'
  | 'category'
  | 'eventDate'
  | 'ticketPrice'
  | 'totalSeats'
  | 'seatsAvailable';

export type AdminEventFieldErrors = Partial<Record<AdminEventFieldName, string>>;

export interface AdminEventFormValues {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  eventDate: string;
  ticketPrice: string;
  totalSeats: string;
  seatsAvailable: string;
}

const VALID_FIELD_NAMES = new Set<AdminEventFieldName>([
  'eventCode',
  'name',
  'venue',
  'category',
  'eventDate',
  'ticketPrice',
  'totalSeats',
  'seatsAvailable',
]);

/**
 * Formats an ISO date string into `YYYY-MM-DDTHH:mm` for `<input type="datetime-local">`.
 */
export function toDateTimeLocalValue(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const pad = (value: number): string => String(value).padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());

  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

export function getInitialCreateFormValues(): AdminEventFormValues {
  return {
    eventCode: '',
    name: '',
    venue: '',
    category: '',
    eventDate: '',
    ticketPrice: '',
    totalSeats: '',
    seatsAvailable: '',
  };
}

export function getInitialEditFormValues(event: EventItem): AdminEventFormValues {
  return {
    eventCode: event.eventCode,
    name: event.name,
    venue: event.venue,
    category: event.category,
    eventDate: toDateTimeLocalValue(event.eventDate),
    ticketPrice: String(Number(event.ticketPrice)),
    totalSeats: String(event.totalSeats),
    seatsAvailable: String(event.seatsAvailable),
  };
}

/**
 * Derives the difference between total seats and available seats (booked or held back).
 */
export function getUnavailableSeatsCount(event: EventItem): number {
  return Math.max(0, event.totalSeats - event.seatsAvailable);
}

function parseOptionalInt(raw: string): number | undefined {
  if (raw.trim() === '') {
    return undefined;
  }
  return Number(raw);
}

function validateCommonTextAndPrice(
  values: AdminEventFormValues,
  fieldErrors: AdminEventFieldErrors,
): number | undefined {
  if (!values.name.trim()) {
    fieldErrors.name = 'Name cannot be empty';
  } else if (values.name.trim().length > 255) {
    fieldErrors.name = 'Name cannot exceed 255 characters';
  }

  if (!values.venue.trim()) {
    fieldErrors.venue = 'Venue cannot be empty';
  } else if (values.venue.trim().length > 255) {
    fieldErrors.venue = 'Venue cannot exceed 255 characters';
  }

  if (!values.category.trim()) {
    fieldErrors.category = 'Category cannot be empty';
  } else if (values.category.trim().length > 100) {
    fieldErrors.category = 'Category cannot exceed 100 characters';
  }

  if (values.ticketPrice.trim() === '') {
    fieldErrors.ticketPrice = 'Ticket price is required';
    return undefined;
  }

  const parsedPrice = Number(values.ticketPrice);
  if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
    fieldErrors.ticketPrice = 'Ticket price cannot be negative';
    return undefined;
  }

  return parsedPrice;
}

/**
 * Validates create-event inputs against `backend/src/modules/events/event.validation.ts`.
 */
export function validateCreateEventForm(values: AdminEventFormValues): {
  payload?: CreateEventPayload;
  fieldErrors: AdminEventFieldErrors;
} {
  const fieldErrors: AdminEventFieldErrors = {};
  const ticketPrice = validateCommonTextAndPrice(values, fieldErrors);

  const parsedDate = values.eventDate.trim() ? new Date(values.eventDate) : null;
  if (!parsedDate || Number.isNaN(parsedDate.getTime())) {
    fieldErrors.eventDate = 'Event date must be a valid date';
  } else if (parsedDate.getTime() <= Date.now()) {
    fieldErrors.eventDate = 'Event date must be in the future';
  }

  const totalSeats = parseOptionalInt(values.totalSeats);
  const seatsAvailable = parseOptionalInt(values.seatsAvailable);

  if (totalSeats === undefined && seatsAvailable === undefined) {
    fieldErrors.totalSeats = 'Total seats is required';
  }

  if (totalSeats !== undefined && (!Number.isInteger(totalSeats) || totalSeats <= 0)) {
    fieldErrors.totalSeats = 'Total seats must be a positive integer';
  }

  if (seatsAvailable !== undefined) {
    if (!Number.isInteger(seatsAvailable) || seatsAvailable < 0) {
      fieldErrors.seatsAvailable = 'Seats available must be a non-negative integer';
    } else if (totalSeats === undefined && seatsAvailable <= 0) {
      fieldErrors.seatsAvailable = 'Seats available must be greater than 0';
    } else if (totalSeats !== undefined && seatsAvailable > totalSeats) {
      fieldErrors.seatsAvailable = 'Seats available cannot exceed total seats';
    }
  }

  if (Object.keys(fieldErrors).length > 0 || ticketPrice === undefined || !parsedDate) {
    return { fieldErrors };
  }

  const payload: CreateEventPayload = {
    name: values.name.trim(),
    venue: values.venue.trim(),
    category: values.category.trim(),
    eventDate: parsedDate.toISOString(),
    ticketPrice,
  };

  if (totalSeats !== undefined) {
    payload.totalSeats = totalSeats;
  }

  if (seatsAvailable !== undefined) {
    payload.seatsAvailable = seatsAvailable;
  }

  return { payload, fieldErrors: {} };
}

/**
 * Validates update-event inputs and builds a minimal diff payload for `PUT /api/events/:id`.
 * Server-side `updateWithBookingLock` enforces confirmed-booking restrictions authoritatively.
 */
export function validateUpdateEventForm(
  values: AdminEventFormValues,
  originalEvent: EventItem,
): {
  payload?: UpdateEventPayload;
  fieldErrors: AdminEventFieldErrors;
  formError?: string;
} {
  const fieldErrors: AdminEventFieldErrors = {};

  const trimmedCode = values.eventCode.trim();
  if (!trimmedCode) {
    fieldErrors.eventCode = 'Event code cannot be empty';
  } else if (trimmedCode.length > 50) {
    fieldErrors.eventCode = 'Event code cannot exceed 50 characters';
  }

  const parsedPrice = validateCommonTextAndPrice(values, fieldErrors);

  const parsedDate = values.eventDate.trim() ? new Date(values.eventDate) : null;
  if (!parsedDate || Number.isNaN(parsedDate.getTime())) {
    fieldErrors.eventDate = 'Event date must be a valid date';
  }

  const totalSeats = parseOptionalInt(values.totalSeats);
  if (totalSeats === undefined || !Number.isInteger(totalSeats) || totalSeats <= 0) {
    fieldErrors.totalSeats = 'Total seats must be a positive integer';
  }

  const seatsAvailable = parseOptionalInt(values.seatsAvailable);
  const seatsAvailableChanged =
    seatsAvailable !== undefined && seatsAvailable !== originalEvent.seatsAvailable;

  if (seatsAvailable === undefined || !Number.isInteger(seatsAvailable) || seatsAvailable < 0) {
    fieldErrors.seatsAvailable = 'Seats available must be a non-negative integer';
  } else if (seatsAvailableChanged && totalSeats !== undefined && seatsAvailable > totalSeats) {
    fieldErrors.seatsAvailable = 'Seats available cannot exceed total seats';
  }

  const originalDateLocal = toDateTimeLocalValue(originalEvent.eventDate);
  const dateChanged = values.eventDate !== originalDateLocal;
  const originalPrice = Number(originalEvent.ticketPrice);
  const priceChanged = parsedPrice !== undefined && parsedPrice !== originalPrice;
  const venueChanged = values.venue.trim() !== originalEvent.venue;

  if (dateChanged && parsedDate && parsedDate.getTime() <= Date.now()) {
    fieldErrors.eventDate = 'Event date must be in the future';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  const payload: UpdateEventPayload = {};

  if (trimmedCode !== originalEvent.eventCode) {
    payload.eventCode = trimmedCode;
  }
  if (values.name.trim() !== originalEvent.name) {
    payload.name = values.name.trim();
  }
  if (venueChanged) {
    payload.venue = values.venue.trim();
  }
  if (values.category.trim() !== originalEvent.category) {
    payload.category = values.category.trim();
  }
  if (dateChanged && parsedDate) {
    payload.eventDate = parsedDate.toISOString();
  }
  if (priceChanged && parsedPrice !== undefined) {
    payload.ticketPrice = parsedPrice;
  }
  if (totalSeats !== undefined && totalSeats !== originalEvent.totalSeats) {
    payload.totalSeats = totalSeats;
  }
  if (seatsAvailableChanged && seatsAvailable !== undefined) {
    payload.seatsAvailable = seatsAvailable;
  }

  if (Object.keys(payload).length === 0) {
    return {
      fieldErrors: {},
      formError: 'Make at least one change before saving.',
    };
  }

  return { payload, fieldErrors: {} };
}

/**
 * Validates positive integer seat additions and past-event constraints.
 */
export function validateAddSeatsInput(
  rawSeats: string,
  event: EventItem,
): { seats?: number; error?: string } {
  if (isEventPast(event.eventDate)) {
    return { error: 'Cannot add seats to a past event' };
  }

  if (rawSeats.trim() === '') {
    return { error: 'Please enter the number of seats to add.' };
  }

  const parsed = Number(rawSeats);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    return { error: 'Seats to add must be a positive whole number.' };
  }

  return { seats: parsed };
}

/**
 * Maps `ApiError` Zod field issues and messages for admin event forms.
 */
export function extractEventApiErrors(error: unknown): {
  formError: string;
  fieldErrors: AdminEventFieldErrors;
} {
  if (!isApiError(error)) {
    return {
      formError: error instanceof Error ? error.message : 'An unexpected error occurred',
      fieldErrors: {},
    };
  }

  const fieldErrors: AdminEventFieldErrors = {};

  if (error.errors) {
    for (const issue of error.errors) {
      const field = issue.field as AdminEventFieldName;
      if (VALID_FIELD_NAMES.has(field)) {
        fieldErrors[field] = issue.message;
      }
    }
  }

  const hasFieldErrors = Object.keys(fieldErrors).length > 0;
  return {
    formError: hasFieldErrors ? '' : error.message,
    fieldErrors,
  };
}
