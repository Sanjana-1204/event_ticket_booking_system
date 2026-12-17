import { BookingStatus, Event, Prisma, PrismaClient } from '@prisma/client';
import {
  CreateEventRepoData,
  LockedEvent,
  SearchEventsRepoFilters,
  UpdateEventRepoData,
} from './event.interfaces';

export class EventRepository {
  constructor(private readonly db: PrismaClient) {}

  async generateNextEventCode(tx: Prisma.TransactionClient): Promise<string> {
    const [{ nextval }] = await tx.$queryRaw<Array<{ nextval: bigint }>>`
      SELECT nextval('"event_code_seq"')
    `;

    return `EVE_${String(nextval).padStart(3, '0')}`;
  }

  async create(data: CreateEventRepoData, tx?: Prisma.TransactionClient): Promise<Event> {
    const client = tx ?? this.db;

    return client.event.create({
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

  async findUpcoming(now: Date, tx?: Prisma.TransactionClient): Promise<Event[]> {
    const client = tx ?? this.db;

    return client.event.findMany({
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

  async search(filters: SearchEventsRepoFilters, tx?: Prisma.TransactionClient): Promise<Event[]> {
    const client = tx ?? this.db;

    return client.event.findMany({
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

  /**
   * Locks an active (non-deleted) event row with `FOR UPDATE` inside an active transaction.
   */
  async findActiveForUpdate(id: string, tx: Prisma.TransactionClient): Promise<LockedEvent | null> {
    const lockedEvents = await tx.$queryRaw<Event[]>`
      SELECT * FROM "events"
      WHERE "id" = ${id}::uuid AND "deletedAt" IS NULL
      FOR UPDATE
    `;

    const lockedEvent = lockedEvents[0];
    if (!lockedEvent) {
      return null;
    }

    return {
      id: lockedEvent.id,
      eventCode: lockedEvent.eventCode,
      name: lockedEvent.name,
      venue: lockedEvent.venue,
      category: lockedEvent.category,
      ticketPrice: lockedEvent.ticketPrice,
      totalSeats: lockedEvent.totalSeats,
      seatsAvailable: lockedEvent.seatsAvailable,
      eventDate: new Date(lockedEvent.eventDate),
    };
  }

  async getConfirmedTicketCount(eventId: string, tx: Prisma.TransactionClient): Promise<number> {
    const bookingAggregate = await tx.booking.aggregate({
      where: {
        eventId,
        status: BookingStatus.CONFIRMED,
      },
      _sum: {
        numberOfTickets: true,
      },
    });

    return bookingAggregate._sum.numberOfTickets ?? 0;
  }

  async isEventCodeTakenByOther(
    eventId: string,
    eventCode: string,
    tx: Prisma.TransactionClient,
  ): Promise<boolean> {
    const duplicate = await tx.event.findUnique({
      where: { eventCode },
      select: { id: true },
    });

    return duplicate !== null && duplicate.id !== eventId;
  }

  async update(
    id: string,
    data: UpdateEventRepoData,
    tx: Prisma.TransactionClient,
  ): Promise<Event> {
    return tx.event.update({
      where: { id },
      data,
    });
  }
}
