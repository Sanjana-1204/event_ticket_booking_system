// Event business logic for creating, listing, searching, updating, deleting, and expanding events.
import { Event } from '@prisma/client';
import { AppError } from '../../middleware/errorHandler';
import { LockedEventContext, UpdateEventRepoData } from './event.interfaces';
import { EventRepository, eventRepository } from './event.repository';
import {
  AddSeatsInput,
  CreateEventInput,
  SearchEventsInput,
  UpdateEventInput,
} from './event.validation';

export class EventService {
  constructor(private readonly eventRepository: EventRepository) {}

  // Validates future event date and seat capacity, then creates a new event.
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

  // Lists active (non-deleted) events starting at or after the current time.
  async getUpcomingEvents(): Promise<Event[]> {
    return this.eventRepository.findUpcoming(new Date());
  }

  // Validates and normalizes search filters before querying upcoming active events.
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

  // Trims optional search text filters and rejects whitespace-only values.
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

  // Updates an active event inside a row-locked transaction enforcing booking invariants.
  async updateEvent(
    id: string,
    payload: UpdateEventInput,
  ): Promise<Omit<Event, 'ticketPrice'> & { ticketPrice: number }> {
    const updated = await this.eventRepository.updateWithBookingLock(
      id,
      async (existingEvent, checkDuplicateEventCode) => {
        if (!existingEvent) {
          throw new AppError(404, 'Event not found');
        }

        return this.buildValidatedUpdateData(existingEvent, payload, checkDuplicateEventCode);
      },
    );

    return {
      ...updated,
      ticketPrice: Number(updated.ticketPrice),
    };
  }

  // Enforces field restrictions and recalculates available seats based on confirmed bookings.
  private async buildValidatedUpdateData(
    existingEvent: LockedEventContext,
    payload: UpdateEventInput,
    checkDuplicateEventCode: (eventCode: string) => Promise<boolean>,
  ): Promise<UpdateEventRepoData> {
    const hasConfirmedBookings = existingEvent.confirmedTickets > 0;

    if (hasConfirmedBookings) {
      if (
        payload.ticketPrice !== undefined &&
        payload.ticketPrice !== Number(existingEvent.ticketPrice)
      ) {
        throw new AppError(400, 'Cannot update ticket price when confirmed bookings exist');
      }

      if (payload.venue !== undefined && payload.venue !== existingEvent.venue) {
        throw new AppError(400, 'Cannot update venue when confirmed bookings exist');
      }

      if (
        payload.eventDate !== undefined &&
        payload.eventDate.getTime() !== existingEvent.eventDate.getTime()
      ) {
        throw new AppError(400, 'Cannot update event date when confirmed bookings exist');
      }
    } else if (payload.eventDate !== undefined && payload.eventDate.getTime() <= Date.now()) {
      throw new AppError(400, 'Event date must be in the future');
    }

    if (payload.eventCode && payload.eventCode !== existingEvent.eventCode) {
      const isDuplicate = await checkDuplicateEventCode(payload.eventCode);
      if (isDuplicate) {
        throw new AppError(409, 'Event code already exists');
      }
    }

    let resolvedSeatsAvailable = payload.seatsAvailable;

    if (payload.totalSeats !== undefined) {
      if (payload.totalSeats < existingEvent.confirmedTickets) {
        throw new AppError(
          400,
          `Total seats (${payload.totalSeats}) cannot be less than confirmed tickets (${existingEvent.confirmedTickets})`,
        );
      }
      resolvedSeatsAvailable = payload.totalSeats - existingEvent.confirmedTickets;
    } else if (payload.seatsAvailable !== undefined) {
      if (hasConfirmedBookings) {
        if (payload.seatsAvailable !== existingEvent.totalSeats - existingEvent.confirmedTickets) {
          throw new AppError(
            400,
            'Cannot update seats available directly when confirmed bookings exist; update total seats instead',
          );
        }
      } else if (payload.seatsAvailable > existingEvent.totalSeats) {
        throw new AppError(400, 'Seats available cannot exceed total seats');
      }
    }

    return {
      eventCode: payload.eventCode,
      name: payload.name,
      venue: payload.venue,
      category: payload.category,
      ticketPrice: payload.ticketPrice,
      totalSeats: payload.totalSeats,
      seatsAvailable: resolvedSeatsAvailable,
      eventDate: payload.eventDate,
    };
  }

  // Soft-deletes an event only when no confirmed bookings exist.
  async deleteEvent(id: string): Promise<void> {
    await this.eventRepository.updateWithBookingLock(id, async (existingEvent) => {
      if (!existingEvent) {
        throw new AppError(404, 'Event not found');
      }

      if (existingEvent.confirmedTickets > 0) {
        throw new AppError(400, 'Cannot delete an event with confirmed bookings');
      }

      return { deletedAt: new Date() };
    });
  }

  // Adds capacity to both totalSeats and seatsAvailable for an upcoming active event.
  async addSeats(
    id: string,
    payload: AddSeatsInput,
  ): Promise<Omit<Event, 'ticketPrice'> & { ticketPrice: number }> {
    const updated = await this.eventRepository.updateWithBookingLock(id, async (existingEvent) => {
      if (!existingEvent) {
        throw new AppError(404, 'Event not found');
      }

      if (existingEvent.eventDate.getTime() <= Date.now()) {
        throw new AppError(400, 'Cannot add seats to a past event');
      }

      return {
        totalSeats: existingEvent.totalSeats + payload.seats,
        seatsAvailable: existingEvent.seatsAvailable + payload.seats,
      };
    });

    return {
      ...updated,
      ticketPrice: Number(updated.ticketPrice),
    };
  }
}

export const eventService = new EventService(eventRepository);
