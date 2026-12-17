import { Role } from '@prisma/client';
import { Router } from 'express';
import { authenticate, authorizeRoles } from '../../middleware/auth.middleware';
import { validateBody, validateParams, validateQuery } from '../../middleware/validate';
import { buildEventModule } from './event.module';
import {
  addSeatsSchema,
  createEventSchema,
  eventIdParamSchema,
  searchEventsSchema,
  updateEventSchema,
} from './event.validation';

export function createEventRouter(): Router {
  const router = Router();
  const { eventController } = buildEventModule();

  router.get('/', authenticate, eventController.getEvents);
  router.get('/search', authenticate, validateQuery(searchEventsSchema), eventController.searchEvents);

  router.post(
    '/',
    authenticate,
    authorizeRoles(Role.ADMIN),
    validateBody(createEventSchema),
    eventController.createEvent,
  );

  router.put(
    '/:id',
    authenticate,
    authorizeRoles(Role.ADMIN),
    validateParams(eventIdParamSchema),
    validateBody(updateEventSchema),
    eventController.updateEvent,
  );

  router.delete(
    '/:id',
    authenticate,
    authorizeRoles(Role.ADMIN),
    validateParams(eventIdParamSchema),
    eventController.deleteEvent,
  );

  router.post(
    '/:id/add-seats',
    authenticate,
    authorizeRoles(Role.ADMIN),
    validateParams(eventIdParamSchema),
    validateBody(addSeatsSchema),
    eventController.addSeats,
  );

  return router;
}

export default createEventRouter();
