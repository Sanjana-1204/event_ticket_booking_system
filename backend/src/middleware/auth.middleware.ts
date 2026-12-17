
import { Role } from '@prisma/client';
import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { AppError } from '../utils/AppError';

export function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  const token = req.cookies?.token;

  if (!token) {
    next(new AppError(401, 'Authentication required'));
    return;
  }

  const secret = process.env.JWT_SECRET_KEY;

  if (!secret) {
    next(new Error('JWT_SECRET_KEY is required'));
    return;
  }

  try {
    const decoded = jwt.verify(token, secret);

    if (
      typeof decoded === 'string' ||
      typeof decoded.sub !== 'string' ||
      ![Role.USER, Role.ADMIN].includes(decoded.role as Role)
    ) {
      next(new AppError(401, 'Invalid authentication token'));
      return;
    }

    req.user = {
      id: decoded.sub,
      role: decoded.role as Role,
    };

    next();
  } catch {
    next(new AppError(401, 'Invalid or expired authentication token'));
  }
}

export function authorizeRoles(...allowedRoles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError(401, 'Authentication required'));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(new AppError(403, 'Not authorized'));
      return;
    }

    next();
  };
}
