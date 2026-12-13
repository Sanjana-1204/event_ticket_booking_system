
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

describe('GET /api/bookings/me', () => {
    let userCookie: string;
    let userId: string;
    let eventId: string;

    beforeAll(async () => {
        const email = `my-bookings-${randomUUID()}@example.com`;

        const registerResponse = await request(app)
            .post('/api/auth/register')
            .send({
                name: 'My Bookings Test User',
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
                name: 'My Bookings Test Event',
                venue: 'Pune Convention Centre',
                category: 'Technology',
                eventDate: new Date('2027-06-15T10:00:00.000Z'),
                ticketPrice: 1500,
                totalSeats: 100,
                seatsAvailable: 98,
            },
        });

        eventId = event.id;

        await prisma.booking.create({
            data: {
                userId,
                eventId,
                numberOfTickets: 2,
                totalAmount: 3000,
            },
        });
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

    it('should return the authenticated user bookings with event details', async () => {
        const response = await request(app)
            .get('/api/bookings/me')
            .set('Cookie', userCookie);

        expect(response.statusCode).toBe(200);

        expect(response.body.bookings).toHaveLength(1);

        expect(response.body.bookings[0]).toMatchObject({
            userId,
            eventId,
            numberOfTickets: 2,
            totalAmount: '3000',
            status: 'CONFIRMED',
            event: {
                id: eventId,
                name: 'My Bookings Test Event',
            },
        });
    });
});
