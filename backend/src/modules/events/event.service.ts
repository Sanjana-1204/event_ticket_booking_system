import { Event } from '@prisma/client';
import { AppError } from '../../middleware/errorHandler';
import { EventRepository, eventRepository } from './event.repository';
import { CreateEventInput, SearchEventsInput } from './event.validation';

export class EventService {
  constructor(private readonly eventRepository: EventRepository) { }

  async createEvent(payload: CreateEventInput): Promise<Event> {
    if (payload.eventDate.getTime() <= Date.now()) {
      throw new AppError(400, 'Event date must be in the future');
    }

    const eventCode = process.env.NODE_ENV === 'test' ? payload.eventCode : undefined;
    const totalSeats = payload.totalSeats ?? payload.seatsAvailable!;
    const seatsAvailable = payload.seatsAvailable ?? payload.totalSeats!;

    return this.eventRepository.create({
      eventCode,
      name: payload.name,
      venue: payload.venue,
      category: payload.category,
      ticketPrice: payload.ticketPrice,
      totalSeats,
      seatsAvailable,
      eventDate: payload.eventDate,
    });
  }

  async getUpcomingEvents(): Promise<Event[]> {
    return this.eventRepository.findUpcoming(new Date());
  }

  async searchEvents(filters: SearchEventsInput): Promise<Event[]> {
    const name = this.normalizeOptionalText(filters.name, 'name');
    const venue = this.normalizeOptionalText(filters.venue, 'venue');
    const category = this.normalizeOptionalText(filters.category, 'category');

    if (filters.minPrice !== undefined && filters.minPrice < 0) {
      throw new AppError(400, 'minPrice cannot be negative');
    }

    if (filters.maxPrice !== undefined && filters.maxPrice < 0) {
      throw new AppError(400, 'maxPrice cannot be negative');
    }

    if (
      filters.minPrice !== undefined &&
      filters.maxPrice !== undefined &&
      filters.minPrice > filters.maxPrice
    ) {
      throw new AppError(400, 'maxPrice must be greater than or equal to minPrice');
    }

    if (
      filters.startDate &&
      filters.endDate &&
      filters.startDate.getTime() > filters.endDate.getTime()
    ) {
      throw new AppError(400, 'endDate must be greater than or equal to startDate');
    }

    const now = new Date();
    const startDate =
      filters.startDate && filters.startDate.getTime() > now.getTime() ? filters.startDate : now;

    return this.eventRepository.search({
      name,
      venue,
      category,
      startDate,
      endDate: filters.endDate,
      minPrice: filters.minPrice,
      maxPrice: filters.maxPrice,
    });
  }

  private normalizeOptionalText(value: string | undefined, fieldName: string): string | undefined {
    if (value === undefined) {
      return undefined;
    }

    const trimmed = value.trim();
    if (!trimmed) {
      throw new AppError(400, `${fieldName} cannot be empty`);
    }

    return trimmed;
  }
}

export const eventService = new EventService(eventRepository);
