import { NextFunction, Request, Response } from 'express';
import { eventService } from './event.service';
import {
  AddSeatsInput,
  CreateEventInput,
  SearchEventsInput,
  UpdateEventInput,
} from './event.validation';

export async function createEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const payload = req.body as CreateEventInput;
    const event = await eventService.createEvent(payload);

    res.status(201).json({ event });
  } catch (error) {
    next(error);
  }
}

export async function getEvents(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const events = await eventService.getUpcomingEvents();

    res.status(200).json({ events });
  } catch (error) {
    next(error);
  }
}

export async function searchEvents(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const filters = req.validatedQuery as SearchEventsInput;
    const events = await eventService.searchEvents(filters);

    res.status(200).json({ events });
  } catch (error) {
    next(error);
  }
}

export async function updateEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params.id as string;
    const payload = req.body as UpdateEventInput;
    const event = await eventService.updateEvent(id, payload);

    res.status(200).json({ event });
  } catch (error) {
    next(error);
  }
}

export async function deleteEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params.id as string;
    await eventService.deleteEvent(id);

    res.status(200).json({ message: 'Event deleted successfully' });
  } catch (error) {
    next(error);
  }
}

export async function addSeats(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params.id as string;
    const payload = req.body as AddSeatsInput;
    const event = await eventService.addSeats(id, payload);

    res.status(200).json({ event });
  } catch (error) {
    next(error);
  }
}
