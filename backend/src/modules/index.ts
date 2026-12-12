import { Router } from 'express';
import authRouter from './auth/auth.routes';
import healthRouter from './health.routes';

const apiRouter: Router = Router();

apiRouter.use('/health', healthRouter);
apiRouter.use('/auth', authRouter);

export default apiRouter;
