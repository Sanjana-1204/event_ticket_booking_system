import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { validateBody, validateParams } from '../../middleware/validate';
import { createBooking, getMyBookings } from './booking.controller';
import { bookingEventIdParamSchema, createBookingSchema } from './booking.validation';

const bookingRouter = Router();

bookingRouter.get('/me', authenticate, getMyBookings);

export const eventBookingRouter = Router();

eventBookingRouter.post(
  '/:id/book',
  authenticate,
  validateParams(bookingEventIdParamSchema),
  validateBody(createBookingSchema),
  createBooking,
);

export default bookingRouter;
