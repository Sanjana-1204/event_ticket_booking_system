import { Booking, BookingStatus, PrismaClient } from '@prisma/client';
import { AppError } from '../../middleware/errorHandler';
import { BookingWithEvent } from './booking.interfaces';
import { BookingRepository } from './booking.repository';
import { CreateBookingInput } from './booking.validation';

const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

export class BookingService {
  constructor(
    private readonly bookingRepository: BookingRepository,
    private readonly db: PrismaClient,
  ) {}

  /**
   * Validates event availability inside a row-locked transaction and reserves tickets atomically.
   */
  async createBooking(
    userId: string,
    eventId: string,
    payload: CreateBookingInput,
  ): Promise<Booking> {
    return this.db.$transaction(async (tx) => {
      const event = await this.bookingRepository.findEventForUpdate(eventId, tx);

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

      await this.bookingRepository.decrementEventSeats(eventId, payload.tickets, tx);

      return this.bookingRepository.create(
        {
          userId,
          eventId,
          numberOfTickets: payload.tickets,
          totalAmount,
        },
        tx,
      );
    });
  }

  /**
   * Retrieves all bookings made by the authenticated user, newest first.
   */
  async getUserBookings(userId: string): Promise<BookingWithEvent[]> {
    return this.bookingRepository.findByUserId(userId);
  }

  /**
   * Cancels a confirmed booking if at least 24 hours remain and restores seats atomically.
   */
  async cancelBooking(userId: string, bookingId: string): Promise<Booking> {
    return this.db.$transaction(async (tx) => {
      const booking = await this.bookingRepository.findForCancellation(userId, bookingId, tx);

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

      const updatedCount = await this.bookingRepository.markCancelledIfConfirmed(
        userId,
        bookingId,
        tx,
      );

      if (updatedCount === 0) {
        throw new AppError(400, 'Booking is already cancelled');
      }

      await this.bookingRepository.incrementEventSeats(
        booking.eventId,
        booking.numberOfTickets,
        tx,
      );

      const updatedBooking = await this.bookingRepository.findById(bookingId, tx);

      if (!updatedBooking) {
        throw new AppError(404, 'Booking not found');
      }

      return updatedBooking;
    });
  }
}
