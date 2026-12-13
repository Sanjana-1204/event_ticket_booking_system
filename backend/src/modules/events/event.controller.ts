import { NextFunction, Request, Response } from 'express';
import { eventService } from './event.service';
import { CreateEventInput } from './event.validation';

export async function createEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const payload = req.body as CreateEventInput;
    const event = await eventService.createEvent(payload);

    res.status(201).json({ event });
  } catch (error) {
    next(error);
  }
}
