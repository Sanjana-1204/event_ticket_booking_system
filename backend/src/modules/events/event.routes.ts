import { Role } from '@prisma/client';
import { Router } from 'express';
import { authenticate, authorizeRoles } from '../../middleware/auth.middleware';
import { validateBody, validateParams, validateQuery } from '../../middleware/validate';
import { createEvent, deleteEvent, getEvents, searchEvents, updateEvent } from './event.controller';
import {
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

export default eventRouter;
