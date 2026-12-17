import { NextFunction, Request, Response } from 'express';
import { AuthService } from './auth.service';
import { LoginInput, RegisterInput } from './auth.validation';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export class AuthController {
  constructor(private readonly authService: AuthService) {}

  register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const payload = req.body as RegisterInput;
      const { user, token } = await this.authService.register(payload);

      this.setAuthCookie(res, token);
      res.status(201).json({ user });
    } catch (error) {
      next(error);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const payload = req.body as LoginInput;
      const { user, token } = await this.authService.login(payload);

      this.setAuthCookie(res, token);
      res.status(200).json({ user });
    } catch (error) {
      next(error);
    }
  };

  private setAuthCookie(res: Response, token: string): void {
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: SEVEN_DAYS_MS,
      path: '/',
    });
  }
}
