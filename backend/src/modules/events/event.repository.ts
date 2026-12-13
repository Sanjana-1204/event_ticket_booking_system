import { BookingStatus, Event } from '@prisma/client';
import { prisma } from '../../config/database';
import {
  CreateEventRepoData,
  LockedEventContext,
  SearchEventsRepoFilters,
  UpdateEventRepoData,
} from './event.interfaces';

export class EventRepository {
  async create(data: CreateEventRepoData): Promise<Event> {
    if (data.eventCode) {
      return prisma.event.create({
        data: {
          eventCode: data.eventCode,
          name: data.name,
          venue: data.venue,
          category: data.category,
          ticketPrice: data.ticketPrice,
          totalSeats: data.totalSeats,
          seatsAvailable: data.seatsAvailable,
          eventDate: data.eventDate,
        },
      });
    }

    return prisma.$transaction(async (tx) => {
      const [{ nextval }] = await tx.$queryRaw<Array<{ nextval: bigint }>>`
        SELECT nextval('"event_code_seq"')
      `;
      const generatedEventCode = `EVE_${String(nextval).padStart(3, '0')}`;

      return tx.event.create({
        data: {
          eventCode: generatedEventCode,
          name: data.name,
          venue: data.venue,
          category: data.category,
          ticketPrice: data.ticketPrice,
          totalSeats: data.totalSeats,
          seatsAvailable: data.seatsAvailable,
          eventDate: data.eventDate,
        },
      });
    });
  }

  async findUpcoming(now: Date): Promise<Event[]> {
    return prisma.event.findMany({
      where: {
        deletedAt: null,
        eventDate: {
          gte: now,
        },
      },
      orderBy: {
        eventDate: 'asc',
      },
    });
  }

  async search(filters: SearchEventsRepoFilters): Promise<Event[]> {
    return prisma.event.findMany({
      where: {
        deletedAt: null,
        eventDate: {
          gte: filters.startDate,
          lte: filters.endDate,
        },
        ticketPrice: {
          gte: filters.minPrice,
          lte: filters.maxPrice,
        },
        name: filters.name ? { contains: filters.name, mode: 'insensitive' } : undefined,
        venue: filters.venue ? { contains: filters.venue, mode: 'insensitive' } : undefined,
        category: filters.category
          ? { contains: filters.category, mode: 'insensitive' }
          : undefined,
      },
      orderBy: {
        eventDate: 'asc',
      },
    });
  }

  async findActiveById(id: string): Promise<Event | null> {
    return prisma.event.findFirst({
      where: {
        id,
        deletedAt: null,
      },
    });
  }

  async findByEventCode(eventCode: string): Promise<Event | null> {
    return prisma.event.findUnique({
      where: {
        eventCode,
      },
    });
  }

  async updateWithBookingLock(
    id: string,
    prepareUpdate: (
      context: LockedEventContext | null,
      checkDuplicateEventCode: (eventCode: string) => Promise<boolean>,
    ) => Promise<UpdateEventRepoData>,
  ): Promise<Event> {
    return prisma.$transaction(async (tx) => {
      const lockedEvents = await tx.$queryRaw<Event[]>`
        SELECT * FROM "events"
        WHERE "id" = ${id}::uuid AND "deletedAt" IS NULL
        FOR UPDATE
      `;

      const lockedEvent = lockedEvents[0];

      if (!lockedEvent) {
        await prepareUpdate(null, async () => false);
        throw new Error('Event not found');
      }

      const bookingAggregate = await tx.booking.aggregate({
        where: {
          eventId: id,
          status: BookingStatus.CONFIRMED,
        },
        _sum: {
          numberOfTickets: true,
        },
      });

      const confirmedTickets = bookingAggregate._sum.numberOfTickets ?? 0;

      const checkDuplicateEventCode = async (eventCode: string): Promise<boolean> => {
        const duplicate = await tx.event.findUnique({
          where: { eventCode },
          select: { id: true },
        });
        return duplicate !== null && duplicate.id !== id;
      };

      const updateData = await prepareUpdate(
        {
          id: lockedEvent.id,
          eventCode: lockedEvent.eventCode,
          name: lockedEvent.name,
          venue: lockedEvent.venue,
          category: lockedEvent.category,
          ticketPrice: lockedEvent.ticketPrice,
          totalSeats: lockedEvent.totalSeats,
          seatsAvailable: lockedEvent.seatsAvailable,
          eventDate: new Date(lockedEvent.eventDate),
          confirmedTickets,
        },
        checkDuplicateEventCode,
      );

      return tx.event.update({
        where: { id },
        data: updateData,
      });
    });
  }
}

export const eventRepository = new EventRepository();
