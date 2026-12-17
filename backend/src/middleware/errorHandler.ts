import { Prisma } from '@prisma/client';
import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../utils/AppError';

function formatZodError(err: ZodError) {
  return {
    message: 'Invalid input',
    errors: err.issues.map((issue) => ({
      field: issue.path.join('.') || 'body',
      message: issue.message,
    })),
  };
}

function getUniqueConstraintMessage(err: Prisma.PrismaClientKnownRequestError): string {
  const target = Array.isArray(err.meta?.target) ? err.meta.target : [];

  if (target.includes('email')) {
    return 'Email is already registered';
  }

  if (target.includes('eventCode')) {
    return 'Event code already exists';
  }

  return 'Resource already exists';
}

/**
 * Central Express error-handling middleware for operational, validation, Prisma, and unexpected errors.
 */
export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      message: err.message,
    });
    return;
  }

  if (err instanceof ZodError) {
    res.status(400).json(formatZodError(err));
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
    res.status(409).json({
      message: getUniqueConstraintMessage(err),
    });
    return;
  }

  console.error('[Unhandled Error]', {
    method: req.method,
    path: req.originalUrl,
    err,
  });

  res.status(500).json({
    message: 'Internal server error',
  });
}
