import { z } from 'zod';

export const bookingEventIdParamSchema = z
  .object({
    id: z.string().uuid('Invalid event ID'),
  })
  .strict();

export const bookingIdParamSchema = z
  .object({
    id: z.string().uuid('Invalid booking ID'),
  })
  .strict();

export const createBookingSchema = z
  .object({
    tickets: z
      .number({
        required_error: 'tickets is required',
        invalid_type_error: 'tickets must be an integer',
      })
      .int('tickets must be an integer')
      .positive('tickets must be greater than 0'),
  })
  .strict();

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
