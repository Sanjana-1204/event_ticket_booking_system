import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { validateBody, validateParams } from '../../middleware/validate';
import { cancelBooking, createBooking, getMyBookings } from './booking.controller';
import {
  bookingEventIdParamSchema,
  bookingIdParamSchema,
  createBookingSchema,
} from './booking.validation';

const bookingRouter = Router();

bookingRouter.get('/me', authenticate, getMyBookings);
bookingRouter.post(
  '/:id/cancel',
  authenticate,
  validateParams(bookingIdParamSchema),
  cancelBooking,
);
bookingRouter.post('/:id/cancel', authenticate, validateParams(bookingIdParamSchema), cancelBooking);

export const eventBookingRouter = Router();

eventBookingRouter.post(
  '/:id/book',
  authenticate,
  validateParams(bookingEventIdParamSchema),
  validateBody(createBookingSchema),
  createBooking,
);

export default bookingRouter;
