import { prisma } from '../../config/database';
import { BookingController } from './booking.controller';
import { BookingRepository } from './booking.repository';
import { BookingService } from './booking.service';

/**
 * Constructs and wires the bookings module dependencies.
 */
export function buildBookingModule() {
  const bookingRepository = new BookingRepository(prisma);
  const bookingService = new BookingService(bookingRepository, prisma);

  return {
    bookingController: new BookingController(bookingService),
  };
}

