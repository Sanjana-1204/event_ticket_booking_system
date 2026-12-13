import { Role } from '@prisma/client';
import { Router } from 'express';
import { authenticate, authorizeRoles } from '../../middleware/auth.middleware';
import { validateBody } from '../../middleware/validate';
import { createEvent, getEvents } from './event.controller';
import { createEventSchema } from './event.validation';

const eventRouter = Router();

eventRouter.get('/', authenticate, getEvents);

eventRouter.post(
  '/',
  authenticate,
  authorizeRoles(Role.ADMIN),
  validateBody(createEventSchema),
  createEvent,
);

export default eventRouter;
