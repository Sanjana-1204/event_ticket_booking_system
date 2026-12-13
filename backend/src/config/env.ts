import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

export const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().default(4900),
    DATABASE_URL: z
      .string({ required_error: 'DATABASE_URL is required' })
      .min(1, 'DATABASE_URL is required')
      .url('DATABASE_URL must be a valid PostgreSQL connection URL'),
    CORS_ORIGIN: z.string().min(1).default('http://localhost:5173'),
    JWT_SECRET_KEY: z.string().min(1).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.NODE_ENV === 'production' && !data.JWT_SECRET_KEY) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['JWT_SECRET_KEY'],
        message: 'JWT_SECRET_KEY is required in production',
      });
    }
  });

export type Env = z.infer<typeof envSchema>;

/**
 * Validates environment variables against the application schema.
 * Throws a descriptive error if required variables are missing or invalid.
 */
export function validateEnv(rawEnv: NodeJS.ProcessEnv = process.env): Env {
  const parsed = envSchema.safeParse(rawEnv);

  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `${issue.path.join('.') || 'env'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${issues}`);
  }

  return parsed.data;
}
