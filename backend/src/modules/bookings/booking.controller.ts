import { NextFunction, Request, Response } from 'express';
import { AppError } from '../../middleware/errorHandler';
import { BookingService } from './booking.service';
import { CreateBookingInput } from './booking.validation';

export class BookingController {
  constructor(private readonly bookingService: BookingService) {}

  createBooking = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = this.getAuthenticatedUserId(req);
      const eventId = req.params.id as string;
      const payload = req.body as CreateBookingInput;

      const booking = await this.bookingService.createBooking(userId, eventId, payload);

      res.status(201).json({ booking });
    } catch (error) {
      next(error);
    }
  };

  getMyBookings = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = this.getAuthenticatedUserId(req);
      const bookings = await this.bookingService.getUserBookings(userId);

      res.status(200).json({ bookings });
    } catch (error) {
      next(error);
    }
  };

  cancelBooking = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = this.getAuthenticatedUserId(req);
      const bookingId = req.params.id as string;

      const booking = await this.bookingService.cancelBooking(userId, bookingId);

      res.status(200).json({ booking });
    } catch (error) {
      next(error);
    }
  };

  private getAuthenticatedUserId(req: Request): string {
    if (!req.user) {
      throw new AppError(401, 'Authentication required');
    }

    return req.user.id;
  }
}
