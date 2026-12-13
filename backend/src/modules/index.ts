import { Router } from 'express';
import authRouter from './auth/auth.routes';
import eventRouter from './events/event.routes';
import healthRouter from './health.routes';

const apiRouter: Router = Router();

apiRouter.use('/health', healthRouter);
apiRouter.use('/auth', authRouter);
apiRouter.use('/events', eventRouter);

export default apiRouter;
