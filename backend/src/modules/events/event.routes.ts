import { Role } from '@prisma/client';
import { Router } from 'express';
import { authenticate, authorizeRoles } from '../../middleware/auth.middleware';
import { validateBody, validateParams, validateQuery } from '../../middleware/validate';
import { createBooking } from '../bookings/booking.controller';
import { createBookingSchema } from '../bookings/booking.validation';
import {
  addSeats,
  createEvent,
  deleteEvent,
  getEvents,
  searchEvents,
  updateEvent,
} from './event.controller';
import {
  addSeatsSchema,
  createEventSchema,
  eventIdParamSchema,
  searchEventsSchema,
  updateEventSchema,
} from './event.validation';

const eventRouter = Router();

eventRouter.get('/', authenticate, getEvents);
eventRouter.get('/search', authenticate, validateQuery(searchEventsSchema), searchEvents);

eventRouter.post(
  '/',
  authenticate,
  authorizeRoles(Role.ADMIN),
  validateBody(createEventSchema),
  createEvent,
);

eventRouter.put(
  '/:id',
  authenticate,
  authorizeRoles(Role.ADMIN),
  validateParams(eventIdParamSchema),
  validateBody(updateEventSchema),
  updateEvent,
);

eventRouter.delete(
  '/:id',
  authenticate,
  authorizeRoles(Role.ADMIN),
  validateParams(eventIdParamSchema),
  deleteEvent,
);

eventRouter.post(
  '/:id/add-seats',
  authenticate,
  authorizeRoles(Role.ADMIN),
  validateParams(eventIdParamSchema),
  validateBody(addSeatsSchema),
  addSeats,
);

eventRouter.post(
  '/:id/book',
  authenticate,
  validateParams(eventIdParamSchema),
  validateBody(createBookingSchema),
  createBooking,
);

export default eventRouter;
