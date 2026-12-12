import { Router } from 'express';
import healthRouter from './health.routes';

const apiRouter = Router();

// health check router
apiRouter.use('/health', healthRouter);

export default apiRouter;
