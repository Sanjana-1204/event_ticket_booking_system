import { Router } from 'express';
import { validateBody } from '../../middleware/validate';
import { buildAuthModule } from './auth.module';
import { loginSchema, registerSchema } from './auth.validation';

export function createAuthRouter(): Router {
  const router = Router();
  const { authController } = buildAuthModule();

  router.post('/register', validateBody(registerSchema), authController.register);
  router.post('/login', validateBody(loginSchema), authController.login);

  return router;
}

export default createAuthRouter();
