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

describe('GET /api/events/search', () => {
    let adminCookie: string;
    let eventId: string;

    beforeAll(async () => {
        const loginResponse = await request(app)
            .post('/api/auth/login')
            .send({
                email: adminEmail,
                password: adminPassword,
            });

        expect(loginResponse.statusCode).toBe(200);
        adminCookie = loginResponse.headers['set-cookie'];

        const event = await prisma.event.create({
            data: {
                eventCode: `TEST-${randomUUID()}`,
                name: 'Searchable Tech Conference',
                venue: 'Pune Convention Centre',
                category: 'Technology',
                eventDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
                ticketPrice: 1500,
                totalSeats: 100,
                seatsAvailable: 100,
            },
        });

        eventId = event.id;
    });

    afterAll(async () => {
        await prisma.event.delete({
            where: { id: eventId },
        });

        await disconnectDatabase();
    });

    it('should return events matching the search query', async () => {
        const response = await request(app)
            .get('/api/events/search')
            .query({ name: 'Searchable Tech Conference' })
            .set('Cookie', adminCookie);

        expect(response.statusCode).toBe(200);

        const event = response.body.events.find(
            (item: { id: string }) => item.id === eventId
        );

        expect(event).toBeDefined();
        expect(event.name).toBe('Searchable Tech Conference');
    });
});
