import { Booking, BookingStatus } from '@prisma/client';
import { AppError } from '../../middleware/errorHandler';
import { BookingWithEvent } from './booking.interfaces';
import { BookingRepository, bookingRepository } from './booking.repository';
import { CreateBookingInput } from './booking.validation';

const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

export class BookingService {
  constructor(private readonly bookingRepository: BookingRepository) {}

  async createBooking(
    userId: string,
    eventId: string,
    payload: CreateBookingInput,
  ): Promise<Booking> {
    return this.bookingRepository.createWithEventLock(eventId, async (event) => {
      if (!event || event.deletedAt !== null) {
        throw new AppError(404, 'Event not found');
      }

      if (event.eventDate.getTime() <= Date.now()) {
        throw new AppError(400, 'Cannot book tickets for a past event');
      }

      if (payload.tickets > event.seatsAvailable) {
        throw new AppError(409, 'Not enough seats available');
      }

      const ticketPriceInCents = Math.round(Number(event.ticketPrice) * 100);
      const totalAmount = (ticketPriceInCents * payload.tickets) / 100;

      return {
        userId,
        eventId,
        numberOfTickets: payload.tickets,
        totalAmount,
      };
    });
  }

  async getUserBookings(userId: string): Promise<BookingWithEvent[]> {
    return this.bookingRepository.findByUserId(userId);
  }

  async cancelBooking(userId: string, bookingId: string): Promise<Booking> {
    return this.bookingRepository.cancelWithTransaction(
      userId,
      bookingId,
      async (booking) => {
        if (!booking) {
          throw new AppError(404, 'Booking not found');
        }

        if (booking.status !== BookingStatus.CONFIRMED) {
          throw new AppError(400, 'Booking is already cancelled');
        }

        const timeUntilEventMs = booking.eventDate.getTime() - Date.now();

        if (timeUntilEventMs <= 0) {
          throw new AppError(
            400,
            'Cannot cancel booking for an event that has already started or passed',
          );
        }

        if (timeUntilEventMs < TWENTY_FOUR_HOURS_MS) {
          throw new AppError(400, 'Cannot cancel booking less than 24 hours before the event');
        }
      },
      () => {
        throw new AppError(400, 'Booking is already cancelled');
      },
    );
  }
}

export const bookingService = new BookingService(bookingRepository);
