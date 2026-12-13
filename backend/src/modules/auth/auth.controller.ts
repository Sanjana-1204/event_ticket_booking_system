import { NextFunction, Request, Response } from 'express';
import { authService } from './auth.service';
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

// user registration through name,email and password
export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const payload = req.body;
    const { user, token } = await authService.register(payload);

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: SEVEN_DAYS_MS,
      path: '/',
    });

    res.status(201).json({ user });
  } catch (error) {
    next(error);
  }
}

// user login through email and password
export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const payload = req.body;
    const { user, token } = await authService.login(payload);

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: SEVEN_DAYS_MS,
      path: '/',
    });

    res.status(200).json({ user });
  } catch (error) {
    next(error);
  }
}
