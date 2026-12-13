import { Router } from 'express';
import authRouter from './auth/auth.routes';
import bookingRouter, { eventBookingRouter } from './bookings/booking.routes';
import eventRouter from './events/event.routes';
import healthRouter from './health.routes';

const apiRouter: Router = Router();

apiRouter.use('/health', healthRouter);
apiRouter.use('/auth', authRouter);
apiRouter.use('/events', eventBookingRouter);
apiRouter.use('/events', eventRouter);
apiRouter.use('/bookings', bookingRouter);

export default apiRouter;
