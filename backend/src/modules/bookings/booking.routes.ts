import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { getMyBookings } from './booking.controller';

const bookingRouter = Router();

bookingRouter.get('/me', authenticate, getMyBookings);

export default bookingRouter;
