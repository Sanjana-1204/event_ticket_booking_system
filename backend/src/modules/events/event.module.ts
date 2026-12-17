import { prisma } from '../../config/database';
import { EventController } from './event.controller';
import { EventRepository } from './event.repository';
import { EventService } from './event.service';

/**
 * Constructs and wires the events module dependencies.
 */
export function buildEventModule() {
  const eventRepository = new EventRepository(prisma);
  const eventService = new EventService(eventRepository, prisma);

  return {
    eventController: new EventController(eventService),
  };
}
