import { Event, Prisma, PrismaClient } from '@prisma/client';
import { AppError } from '../../middleware/errorHandler';
import { LockedEventContext, UpdateEventRepoData } from './event.interfaces';
import { EventRepository } from './event.repository';
import {
  AddSeatsInput,
  CreateEventInput,
  SearchEventsInput,
  UpdateEventInput,
} from './event.validation';

export type SerializedEvent = Omit<Event, 'ticketPrice'> & { ticketPrice: number };

export class EventService {
  constructor(
    private readonly eventRepository: EventRepository,
    private readonly db: PrismaClient,
  ) {}

  /**
   * Validates future event date and seat capacity, then creates a new event.
   */
  async createEvent(payload: CreateEventInput): Promise<Event> {
    if (payload.eventDate.getTime() <= Date.now()) {
      throw new AppError(400, 'Event date must be in the future');
    }

    const explicitEventCode = process.env.NODE_ENV === 'test' ? payload.eventCode : undefined;
    const totalSeats = payload.totalSeats ?? payload.seatsAvailable!;
    const seatsAvailable = payload.seatsAvailable ?? payload.totalSeats!;

    const baseData = {
      name: payload.name,
      venue: payload.venue,
      category: payload.category,
      ticketPrice: payload.ticketPrice,
      totalSeats,
      seatsAvailable,
      eventDate: payload.eventDate,
    };

    if (explicitEventCode) {
      return this.eventRepository.create({
        ...baseData,
        eventCode: explicitEventCode,
      });
    }

    return this.db.$transaction(async (tx) => {
      const generatedEventCode = await this.eventRepository.generateNextEventCode(tx);

      return this.eventRepository.create(
        {
          ...baseData,
          eventCode: generatedEventCode,
        },
        tx,
      );
    });
  }

  /**
   * Lists active (non-deleted) events starting at or after the current time.
   */
  async getUpcomingEvents(): Promise<Event[]> {
    return this.eventRepository.findUpcoming(new Date());
  }

  /**
   * Validates and normalizes search filters before querying upcoming active events.
   */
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

  /**
   * Updates an active event inside a row-locked transaction enforcing booking invariants.
   */
  async updateEvent(id: string, payload: UpdateEventInput): Promise<SerializedEvent> {
    const updated = await this.db.$transaction(async (tx) => {
      const existingEvent = await this.lockEventWithConfirmedTickets(id, tx);
      const updateData = await this.buildValidatedUpdateData(existingEvent, payload, tx);

      return this.eventRepository.update(id, updateData, tx);
    });

    return this.serializeEvent(updated);
  }

  /**
   * Soft-deletes an event only when no confirmed bookings exist.
   */
  async deleteEvent(id: string): Promise<void> {
    await this.db.$transaction(async (tx) => {
      const existingEvent = await this.lockEventWithConfirmedTickets(id, tx);

      if (existingEvent.confirmedTickets > 0) {
        throw new AppError(400, 'Cannot delete an event with confirmed bookings');
      }

      await this.eventRepository.update(id, { deletedAt: new Date() }, tx);
    });
  }

  /**
   * Adds capacity to both totalSeats and seatsAvailable for an upcoming active event.
   */
  async addSeats(id: string, payload: AddSeatsInput): Promise<SerializedEvent> {
    const updated = await this.db.$transaction(async (tx) => {
      const existingEvent = await this.eventRepository.findActiveForUpdate(id, tx);

      if (!existingEvent) {
        throw new AppError(404, 'Event not found');
      }

      if (existingEvent.eventDate.getTime() <= Date.now()) {
        throw new AppError(400, 'Cannot add seats to a past event');
      }

      return this.eventRepository.update(
        id,
        {
          totalSeats: existingEvent.totalSeats + payload.seats,
          seatsAvailable: existingEvent.seatsAvailable + payload.seats,
        },
        tx,
      );
    });

    return this.serializeEvent(updated);
  }

  private async lockEventWithConfirmedTickets(
    id: string,
    tx: Prisma.TransactionClient,
  ): Promise<LockedEventContext> {
    const existingEvent = await this.eventRepository.findActiveForUpdate(id, tx);

    if (!existingEvent) {
      throw new AppError(404, 'Event not found');
    }

    const confirmedTickets = await this.eventRepository.getConfirmedTicketCount(id, tx);

    return {
      ...existingEvent,
      confirmedTickets,
    };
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

  private async buildValidatedUpdateData(
    existingEvent: LockedEventContext,
    payload: UpdateEventInput,
    tx: Prisma.TransactionClient,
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
      const isDuplicate = await this.eventRepository.isEventCodeTakenByOther(
        existingEvent.id,
        payload.eventCode,
        tx,
      );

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

  private serializeEvent(event: Event): SerializedEvent {
    return {
      ...event,
      ticketPrice: Number(event.ticketPrice),
    };
  }
}
