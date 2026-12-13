import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { App } from '../../../src/app';
import { disconnectDatabase, prisma } from '../../../src/config/database';
import type { Env } from '../../../src/config/env';

const adminEmail = process.env.ADMIN_EMAIL;
const adminPassword = process.env.ADMIN_PASSWORD;

const testEnv: Env = {
    NODE_ENV: 'test',
    PORT: 5000,
    DATABASE_URL: process.env.DATABASE_URL!,
    CORS_ORIGIN: 'http://localhost:5173',
};

const { app } = new App(testEnv);

describe('POST /api/events', () => {
    let adminCookie: string;
    let eventId: string;

    beforeAll(async () => {
        const response = await request(app).post('/api/auth/login').send({
            email: adminEmail,
            password: adminPassword,
        });
        expect(response.statusCode).toBe(200);
        expect(response.headers['set-cookie']).toBeDefined();

        adminCookie = response.headers['set-cookie'];
    });

    afterAll(async () => {
        if (eventId) {
            await prisma.event.delete({
                where: { id: eventId },
            });
        }

        await disconnectDatabase();
    });

    it('should allow an admin to create an event', async () => {
        const eventData = {
            eventCode: `TEST-${randomUUID()}`,
            name: 'Tech Conference 2027',
            venue: 'Pune Convention Centre',
            category: 'Technology',
            eventDate: new Date('2027-06-15T10:00:00.000Z').toISOString(),
            ticketPrice: 1500,
            seatsAvailable: 100,
        };

        const response = await request(app)
            .post('/api/events')
            .set('Cookie', adminCookie)
            .send(eventData);

        expect(response.statusCode).toBe(201);
        expect(response.body.event).toMatchObject({
            ...eventData,
            ticketPrice: '1500',
        });
        // take the event's Id so we can single delete it in afterAll
        eventId = response.body.event.id;
        const savedEvent = await prisma.event.findUnique({
            where: { eventCode: eventData.eventCode },
        });

        expect(savedEvent).not.toBeNull();
        expect(savedEvent?.name).toBe(eventData.name);
        expect(savedEvent?.seatsAvailable).toBe(100);
    });
});