import { NextFunction, Request, Response } from 'express';
import { AppError } from '../../middleware/errorHandler';
import { bookingService } from './booking.service';
import { CreateBookingInput } from './booking.validation';

export async function createBooking(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError(401, 'Authentication required');
    }

    const eventId = req.params.id as string;
    const payload = req.body as CreateBookingInput;
    const booking = await bookingService.createBooking(req.user.id, eventId, payload);

    res.status(201).json({ booking });
  } catch (error) {
    next(error);
  }
}

export async function getMyBookings(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError(401, 'Authentication required');
    }

    const bookings = await bookingService.getUserBookings(req.user.id);

    res.status(200).json({ bookings });
  } catch (error) {
    next(error);
  }
}

export async function cancelBooking(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError(401, 'Authentication required');
    }

    const bookingId = req.params.id as string;
    const booking = await bookingService.cancelBooking(req.user.id, bookingId);

    res.status(200).json({ booking });
  } catch (error) {
    next(error);
  }
}
