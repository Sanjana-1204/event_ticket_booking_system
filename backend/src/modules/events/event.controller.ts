import { NextFunction, Request, Response } from 'express';
import { EventService } from './event.service';
import {
  AddSeatsInput,
  CreateEventInput,
  SearchEventsInput,
  UpdateEventInput,
} from './event.validation';

export class EventController {
  constructor(private readonly eventService: EventService) {}

  createEvent = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const payload = req.body as CreateEventInput;
      const event = await this.eventService.createEvent(payload);

      res.status(201).json({ event });
    } catch (error) {
      next(error);
    }
  };

  getEvents = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const events = await this.eventService.getUpcomingEvents();

      res.status(200).json({ events });
    } catch (error) {
      next(error);
    }
  };

  searchEvents = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const filters = req.validatedQuery as SearchEventsInput;
      const events = await this.eventService.searchEvents(filters);

      res.status(200).json({ events });
    } catch (error) {
      next(error);
    }
  };

  updateEvent = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = req.params.id as string;
      const payload = req.body as UpdateEventInput;
      const event = await this.eventService.updateEvent(id, payload);

      res.status(200).json({ event });
    } catch (error) {
      next(error);
    }
  };

  deleteEvent = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = req.params.id as string;
      await this.eventService.deleteEvent(id);

      res.status(200).json({ message: 'Event deleted successfully' });
    } catch (error) {
      next(error);
    }
  };

  addSeats = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = req.params.id as string;
      const payload = req.body as AddSeatsInput;
      const event = await this.eventService.addSeats(id, payload);

      res.status(200).json({ event });
    } catch (error) {
      next(error);
    }
  };
}
