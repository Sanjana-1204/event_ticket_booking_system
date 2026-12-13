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

describe('PUT /api/events/:id', () => {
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
                name: 'Original Event',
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

    it('should allow an admin to update an event', async () => {
        const updateData = {
            name: 'Updated Tech Conference',
            venue: 'Mumbai Convention Centre',
            ticketPrice: 2000,
        };

        const response = await request(app)
            .put(`/api/events/${eventId}`)
            .set('Cookie', adminCookie)
            .send(updateData);

        expect(response.statusCode).toBe(200);
        expect(response.body.event).toMatchObject(updateData);

        const updatedEvent = await prisma.event.findUnique({
            where: { id: eventId },
        });

        expect(updatedEvent?.name).toBe(updateData.name);
        expect(updatedEvent?.venue).toBe(updateData.venue);
    });
});