
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { App } from '../../../src/app';
import { disconnectDatabase, prisma } from '../../../src/config/database';
import type { Env } from '../../../src/config/env';

const testEnv: Env = {
    NODE_ENV: 'test',
    PORT: 5000,
    DATABASE_URL: process.env.DATABASE_URL!,
    CORS_ORIGIN: 'http://localhost:5173',
};

const { app } = new App(testEnv);

describe('POST /api/bookings/:id/cancel', () => {
    let userCookie: string;
    let userId: string;
    let eventId: string;
    let bookingId: string;

    beforeAll(async () => {
        const email = `cancel-booking-${randomUUID()}@example.com`;

        const registerResponse = await request(app)
            .post('/api/auth/register')
            .send({
                name: 'Cancel Booking Test User',
                email,
                password: 'TestPassword123!',
            });

        expect(registerResponse.statusCode).toBe(201);
        expect(registerResponse.headers['set-cookie']).toBeDefined();

        userCookie = registerResponse.headers['set-cookie'] as unknown as string;
        userId = registerResponse.body.user.id;

        const event = await prisma.event.create({
            data: {
                eventCode: `TEST-${randomUUID()}`,
                name: 'Cancel Booking Test Event',
                venue: 'Pune Convention Centre',
                category: 'Technology',
                eventDate: new Date('2027-06-15T10:00:00.000Z'),
                ticketPrice: 1500,
                totalSeats: 100,
                seatsAvailable: 98,
            },
        });

        eventId = event.id;

        const booking = await prisma.booking.create({
            data: {
                userId,
                eventId,
                numberOfTickets: 2,
                totalAmount: 3000,
                status: 'CONFIRMED',
            },
        });

        bookingId = booking.id;
    });

    afterAll(async () => {
        if (eventId) {
            await prisma.booking.deleteMany({
                where: { eventId },
            });

            await prisma.event.deleteMany({
                where: { id: eventId },
            });
        }

        if (userId) {
            await prisma.user.deleteMany({
                where: { id: userId },
            });
        }

        await disconnectDatabase();
    });

    it('should allow a user to cancel their confirmed booking', async () => {
        const response = await request(app)
            .post(`/api/bookings/${bookingId}/cancel`)
            .set('Cookie', userCookie);

        expect(response.statusCode).toBe(200);

        expect(response.body.booking).toMatchObject({
            id: bookingId,
            status: 'CANCELLED',
            numberOfTickets: 2,
        });

        expect(response.body.booking.cancelledAt).toBeDefined();

        const updatedEvent = await prisma.event.findUnique({
            where: { id: eventId },
        });

        expect(updatedEvent?.seatsAvailable).toBe(100);

        const updatedBooking = await prisma.booking.findUnique({
            where: { id: bookingId },
        });

        expect(updatedBooking?.status).toBe('CANCELLED');
        expect(updatedBooking?.cancelledAt).not.toBeNull();
    });
});
