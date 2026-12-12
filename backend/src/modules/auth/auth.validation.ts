import { z } from 'zod';

export const registerSchema = z
  .object({
    name: z.string({ required_error: 'Name is required' }).trim().min(1, 'Name cannot be empty'),
    email: z
      .string({ required_error: 'Email is required' })
      .trim()
      .email('Email must be a valid email address')
      .toLowerCase(),
    password: z
      .string({ required_error: 'Password is required' })
      .min(8, 'Password must be at least 8 characters long'),
  })
  .strict();

export type RegisterInput = z.infer<typeof registerSchema>;
