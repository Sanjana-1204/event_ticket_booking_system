import { Router } from 'express';
import { validateBody } from '../../middleware/validate';
import { login, register } from './auth.controller';
import { loginSchema, registerSchema } from './auth.validation';

const authRouter = Router();

authRouter.post('/register', validateBody(registerSchema), register);
authRouter.post('/login', validateBody(loginSchema), login);

export default authRouter;
