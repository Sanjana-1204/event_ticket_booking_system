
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

describe('POST /api/events/:id/book', () => {
    let userCookie: string;
    let userId: string;
    let eventId: string;

    beforeAll(async () => {
        const email = `booking-${randomUUID()}@example.com`;
        const password = 'TestPassword123!';

        const registerResponse = await request(app)
            .post('/api/auth/register')
            .send({
                name: 'Booking Test User',
                email,
                password,
            });

        expect(registerResponse.statusCode).toBe(201);
        expect(registerResponse.headers['set-cookie']).toBeDefined();

        userCookie = registerResponse.headers['set-cookie'] as unknown as string;
        userId = registerResponse.body.user.id;

        const event = await prisma.event.create({
            data: {
                eventCode: `TEST-${randomUUID()}`,
                name: 'Booking Test Event',
                venue: 'Pune Convention Centre',
                category: 'Technology',
                eventDate: new Date('2027-06-15T10:00:00.000Z'),
                ticketPrice: 1500,
                totalSeats: 100,
                seatsAvailable: 100,
            },
        });

        eventId = event.id;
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

    it('should allow an authenticated user to book tickets', async () => {
        const response = await request(app)
            .post(`/api/events/${eventId}/book`)
            .set('Cookie', userCookie)
            .send({ tickets: 2 });

        expect(response.statusCode).toBe(201);

        expect(response.body.booking).toMatchObject({
            userId,
            eventId,
            numberOfTickets: 2,
            totalAmount: '3000',
            status: 'CONFIRMED',
        });

        const savedEvent = await prisma.event.findUnique({
            where: { id: eventId },
        });

        expect(savedEvent?.seatsAvailable).toBe(98);

        const savedBooking = await prisma.booking.findUnique({
            where: { id: response.body.booking.id },
        });

        expect(savedBooking).not.toBeNull();
        expect(savedBooking?.numberOfTickets).toBe(2);
    });
});
