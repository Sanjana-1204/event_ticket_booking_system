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

describe('POST /api/events/:id/add-seats', () => {
    let adminCookie: string;
    let eventId: string;

    beforeAll(async () => {
        const loginResponse = await request(app)
            .post('/api/auth/login')
            .send({
                email: process.env.ADMIN_EMAIL,
                password: process.env.ADMIN_PASSWORD,
            });

        expect(loginResponse.statusCode).toBe(200);
        expect(loginResponse.headers['set-cookie']).toBeDefined();

        adminCookie = loginResponse.headers['set-cookie'] as unknown as string;

        const event = await prisma.event.create({
            data: {
                eventCode: `TEST-${randomUUID()}`,
                name: 'Add Seats Test Event',
                venue: 'Pune Convention Centre',
                category: 'Technology',
                eventDate: new Date('2027-06-15T10:00:00.000Z'),
                ticketPrice: 1500,
                totalSeats: 100,
                seatsAvailable: 80,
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

        await disconnectDatabase();
    });

    it('should allow an admin to add seats to an event', async () => {
        const response = await request(app)
            .post(`/api/events/${eventId}/add-seats`)
            .set('Cookie', adminCookie)
            .send({ seats: 50 });

        expect(response.statusCode).toBe(200);

        const updatedEvent = await prisma.event.findUnique({
            where: { id: eventId },
        });

        expect(updatedEvent?.totalSeats).toBe(150);
        expect(updatedEvent?.seatsAvailable).toBe(130);
    });
});
