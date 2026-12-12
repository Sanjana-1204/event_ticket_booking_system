import { Router } from 'express';
import { validateBody } from '../../middleware/validate';
import { register } from './auth.controller';
import { registerSchema } from './auth.validation';

const authRouter = Router();

authRouter.post('/register', validateBody(registerSchema), register);

export default authRouter;
