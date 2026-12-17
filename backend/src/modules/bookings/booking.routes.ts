import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { validateBody, validateParams } from '../../middleware/validate';
import { buildBookingModule } from './booking.module';
import {
  bookingEventIdParamSchema,
  bookingIdParamSchema,
  createBookingSchema,
} from './booking.validation';

export function createBookingRouters() {
  const { bookingController } = buildBookingModule();

  const bookingRouter = Router();
  bookingRouter.get('/me', authenticate, bookingController.getMyBookings);
  bookingRouter.post(
    '/:id/cancel',
    authenticate,
    validateParams(bookingIdParamSchema),
    bookingController.cancelBooking,
  );

  const eventBookingRouter = Router();
  eventBookingRouter.post(
    '/:id/book',
    authenticate,
    validateParams(bookingEventIdParamSchema),
    validateBody(createBookingSchema),
    bookingController.createBooking,
  );

  return { bookingRouter, eventBookingRouter };
}

const { bookingRouter, eventBookingRouter } = createBookingRouters();

export { eventBookingRouter };
export default bookingRouter;
