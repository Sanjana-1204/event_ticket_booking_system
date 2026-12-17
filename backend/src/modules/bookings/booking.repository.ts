import { Booking, BookingStatus, Event, Prisma, PrismaClient } from '@prisma/client';
import {
  BookingWithEvent,
  CancelableBookingContext,
  CreateBookingRepoData,
  LockedBookableEvent,
} from './booking.interfaces';

export class BookingRepository {
  constructor(private readonly db: PrismaClient) {}

  /**
   * Locks an event row with `FOR UPDATE` inside an active transaction.
   */
  async findEventForUpdate(
    eventId: string,
    tx: Prisma.TransactionClient,
  ): Promise<LockedBookableEvent | null> {
    const lockedEvents = await tx.$queryRaw<Event[]>`
      SELECT * FROM "events"
      WHERE "id" = ${eventId}::uuid
      FOR UPDATE
    `;

    const lockedEvent = lockedEvents[0];
    if (!lockedEvent) {
      return null;
    }

    return {
      id: lockedEvent.id,
      ticketPrice: lockedEvent.ticketPrice,
      seatsAvailable: lockedEvent.seatsAvailable,
      eventDate: new Date(lockedEvent.eventDate),
      deletedAt: lockedEvent.deletedAt ? new Date(lockedEvent.deletedAt) : null,
    };
  }

  async decrementEventSeats(
    eventId: string,
    tickets: number,
    tx: Prisma.TransactionClient,
  ): Promise<void> {
    await tx.event.update({
      where: { id: eventId },
      data: {
        seatsAvailable: {
          decrement: tickets,
        },
      },
    });
  }

  async incrementEventSeats(
    eventId: string,
    tickets: number,
    tx: Prisma.TransactionClient,
  ): Promise<void> {
    await tx.event.update({
      where: { id: eventId },
      data: {
        seatsAvailable: {
          increment: tickets,
        },
      },
    });
  }

  async create(data: CreateBookingRepoData, tx: Prisma.TransactionClient): Promise<Booking> {
    return tx.booking.create({
      data: {
        userId: data.userId,
        eventId: data.eventId,
        numberOfTickets: data.numberOfTickets,
        totalAmount: data.totalAmount,
        status: BookingStatus.CONFIRMED,
      },
    });
  }

  async findByUserId(userId: string, tx?: Prisma.TransactionClient): Promise<BookingWithEvent[]> {
    const client = tx ?? this.db;

    return client.booking.findMany({
      where: { userId },
      include: {
        event: {
          select: {
            id: true,
            eventCode: true,
            name: true,
            venue: true,
            category: true,
            ticketPrice: true,
            eventDate: true,
            deletedAt: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findForCancellation(
    userId: string,
    bookingId: string,
    tx: Prisma.TransactionClient,
  ): Promise<CancelableBookingContext | null> {
    const existing = await tx.booking.findFirst({
      where: {
        id: bookingId,
        userId,
      },
      select: {
        id: true,
        userId: true,
        eventId: true,
        numberOfTickets: true,
        status: true,
        event: {
          select: {
            eventDate: true,
          },
        },
      },
    });

    if (!existing) {
      return null;
    }

    return {
      id: existing.id,
      userId: existing.userId,
      eventId: existing.eventId,
      numberOfTickets: existing.numberOfTickets,
      status: existing.status,
      eventDate: existing.event.eventDate,
    };
  }

  async markCancelledIfConfirmed(
    userId: string,
    bookingId: string,
    tx: Prisma.TransactionClient,
  ): Promise<number> {
    const result = await tx.booking.updateMany({
      where: {
        id: bookingId,
        userId,
        status: BookingStatus.CONFIRMED,
      },
      data: {
        status: BookingStatus.CANCELLED,
        cancelledAt: new Date(),
      },
    });

    return result.count;
  }

  async findById(bookingId: string, tx: Prisma.TransactionClient): Promise<Booking | null> {
    return tx.booking.findUnique({
      where: { id: bookingId },
    });
  }
}
