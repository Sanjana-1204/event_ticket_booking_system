import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { App } from '../../../src/app';
import { disconnectDatabase } from '../../../src/config/database';
import type { Env } from '../../../src/config/env';

const testEmail = `login+${randomUUID()}@example.com`;
const testPassword = 'TestPassword123!';

const testEnv: Env = {
    NODE_ENV: 'test',
    PORT: 5000,
    DATABASE_URL: process.env.DATABASE_URL!,
    CORS_ORIGIN: 'http://localhost:5173',
};

const { app } = new App(testEnv);

describe('POST /api/auth/login', () => {
    beforeAll(async () => {
        // Create a registered user for the login test.
        await request(app).post('/api/auth/register').send({
            name: 'Login Test User',
            email: testEmail,
            password: testPassword,
        });
    });

    afterAll(async () => {
        await disconnectDatabase();
    });

    it('should log in an existing user', async () => {
        const response = await request(app).post('/api/auth/login').send({
            email: testEmail,
            password: testPassword,
        });

        expect(response.statusCode).toBe(200);
        expect(response.body).toHaveProperty('user');
        expect(response.body.user.email).toBe(testEmail);
        expect(response.body.user).not.toHaveProperty('password');

        const cookies = response.headers['set-cookie'];
        expect(String(cookies).includes('HttpOnly')).toBe(true);
    });

    it('should reject login with an incorrect password', async () => {
        const response = await request(app).post('/api/auth/login').send({
            email: testEmail,
            password: 'WrongPassword123!',
        });

        expect(response.statusCode).toBe(401);
        expect(response.headers['set-cookie']).toBeUndefined();
    });

    it('should reject login with an unregistered email address', async () => {
        const response = await request(app).post('/api/auth/login').send({
            email: `unknown+${randomUUID()}@example.com`,
            password: testPassword,
        });

        expect(response.statusCode).toBe(401);
        expect(response.headers['set-cookie']).toBeUndefined();
    });
});