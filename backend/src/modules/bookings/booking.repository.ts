import { Booking, BookingStatus, Event } from '@prisma/client';
import { prisma } from '../../config/database';
import {
  BookingWithEvent,
  CancelableBookingContext,
  CreateBookingRepoData,
  LockedBookableEvent,
} from './booking.interfaces';

export class BookingRepository {
  async createWithEventLock(
    eventId: string,
    prepareBooking: (event: LockedBookableEvent | null) => Promise<CreateBookingRepoData>,
  ): Promise<Booking> {
    return prisma.$transaction(async (tx) => {
      const lockedEvents = await tx.$queryRaw<Event[]>`
        SELECT * FROM "events"
        WHERE "id" = ${eventId}::uuid
        FOR UPDATE
      `;

      const lockedEvent = lockedEvents[0];

      const bookingData = await prepareBooking(
        lockedEvent
          ? {
              id: lockedEvent.id,
              ticketPrice: lockedEvent.ticketPrice,
              seatsAvailable: lockedEvent.seatsAvailable,
              eventDate: new Date(lockedEvent.eventDate),
              deletedAt: lockedEvent.deletedAt ? new Date(lockedEvent.deletedAt) : null,
            }
          : null,
      );

      await tx.event.update({
        where: { id: eventId },
        data: {
          seatsAvailable: {
            decrement: bookingData.numberOfTickets,
          },
        },
      });

      return tx.booking.create({
        data: {
          userId: bookingData.userId,
          eventId: bookingData.eventId,
          numberOfTickets: bookingData.numberOfTickets,
          totalAmount: bookingData.totalAmount,
          status: BookingStatus.CONFIRMED,
        },
      });
    });
  }

  async findByUserId(userId: string): Promise<BookingWithEvent[]> {
    return prisma.booking.findMany({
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

  async cancelWithTransaction(
    userId: string,
    bookingId: string,
    validateCancel: (booking: CancelableBookingContext | null) => Promise<void>,
    onConcurrentCancel: () => never,
  ): Promise<Booking> {
    return prisma.$transaction(async (tx) => {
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

      await validateCancel(
        existing
          ? {
              id: existing.id,
              userId: existing.userId,
              eventId: existing.eventId,
              numberOfTickets: existing.numberOfTickets,
              status: existing.status,
              eventDate: existing.event.eventDate,
            }
          : null,
      );

      const conditionalUpdate = await tx.booking.updateMany({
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

      if (conditionalUpdate.count === 0) {
        onConcurrentCancel();
      }

      await tx.event.update({
        where: { id: existing!.eventId },
        data: {
          seatsAvailable: {
            increment: existing!.numberOfTickets,
          },
        },
      });

      const updatedBooking = await tx.booking.findUnique({
        where: { id: bookingId },
      });

      return updatedBooking!;
    });
  }
}

export const bookingRepository = new BookingRepository();
