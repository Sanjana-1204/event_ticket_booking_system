import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { App } from '../../../src/app';
import { disconnectDatabase, prisma } from '../../../src/config/database';
import type { Env } from '../../../src/config/env';

const adminEmail = process.env.ADMIN_EMAIL!;
const adminPassword = process.env.ADMIN_PASSWORD!;

const testEnv: Env = {
    NODE_ENV: 'test',
    PORT: 5000,
    DATABASE_URL: process.env.DATABASE_URL!,
    CORS_ORIGIN: 'http://localhost:5173',
};

const { app } = new App(testEnv);

describe('DELETE /api/events/:id', () => {
    let adminCookie: string;
    let eventId: string;

    beforeAll(async () => {
        const login = await request(app).post('/api/auth/login').send({
            email: adminEmail,
            password: adminPassword,
        });

        expect(login.statusCode).toBe(200);
        adminCookie = login.headers['set-cookie'];

        const event = await prisma.event.create({
            data: {
                eventCode: `TEST-${randomUUID()}`,
                name: 'Event to Delete',
                venue: 'Pune Convention Centre',
                category: 'Technology',
                eventDate: new Date(Date.now() + 30 * 86400000),
                ticketPrice: 1500,
                totalSeats: 100,
                seatsAvailable: 100,
            },
        });

        eventId = event.id;
    });

    afterAll(async () => {
        await prisma.event.deleteMany({
            where: { id: eventId },
        });

        await disconnectDatabase();
    });

    it('should allow an admin to soft-delete an event', async () => {
        const response = await request(app)
            .delete(`/api/events/${eventId}`)
            .set('Cookie', adminCookie);

        expect(response.statusCode).toBe(200);

        const deletedEvent = await prisma.event.findUnique({
            where: { id: eventId },
        });

        expect(deletedEvent).not.toBeNull();
        expect(deletedEvent?.deletedAt).not.toBeNull();
    });
});
