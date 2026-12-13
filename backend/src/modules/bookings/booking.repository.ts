import { Booking, BookingStatus, Event } from '@prisma/client';
import { prisma } from '../../config/database';
import { BookingWithEvent, CreateBookingRepoData, LockedBookableEvent } from './booking.interfaces';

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
}

export const bookingRepository = new BookingRepository();
