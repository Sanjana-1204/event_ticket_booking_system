import { Event } from '@prisma/client';
import { AppError } from '../../middleware/errorHandler';
import { EventRepository, eventRepository } from './event.repository';
import { CreateEventInput } from './event.validation';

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
}

export const eventService = new EventService(eventRepository);
