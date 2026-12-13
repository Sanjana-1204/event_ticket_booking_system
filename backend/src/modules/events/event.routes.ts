import { Role } from '@prisma/client';
import { Router } from 'express';
import { authenticate, authorizeRoles } from '../../middleware/auth.middleware';
import { validateBody, validateQuery } from '../../middleware/validate';
import { createEvent, getEvents, searchEvents } from './event.controller';
import { createEventSchema, searchEventsSchema } from './event.validation';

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

export default eventRouter;
