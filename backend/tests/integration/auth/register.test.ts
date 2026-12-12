import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { App } from '../../../src/app';
import { disconnectDatabase, prisma } from '../../../src/config/database';
import type { Env } from '../../../src/config/env';

const testEmail = `test+${randomUUID()}@example.com`;
const testPassword = 'TestPassword123!';

const testEnv: Env = {
    NODE_ENV: 'test',
    PORT: 5000,
    DATABASE_URL: process.env.DATABASE_URL!,
    CORS_ORIGIN: 'http://localhost:5173',
};

const { app } = new App(testEnv);

describe('POST /api/auth/register', () => {
    afterAll(async () => {
        await disconnectDatabase();
    });

    it('should register a new user', async () => {
        const response = await request(app).post('/api/auth/register').send({
            name: 'Test User',
            email: testEmail,
            password: testPassword,
        });

        expect(response.statusCode).toBe(201);
        expect(response.body).toHaveProperty('user');
        expect(response.body.user).toHaveProperty('id');
        expect(response.body.user.name).toBe('Test User');
        expect(response.body.user.email).toBe(testEmail);
        expect(response.body.user).not.toHaveProperty('password');
        expect(response.body.user).not.toHaveProperty('passwordHash');

        const cookies = response.headers['set-cookie'];
        expect(String(cookies).includes('HttpOnly')).toBe(true);
    });

    describe('Email validation and uniqueness', () => {
        it('should reject an invalid email address', async () => {
            const response = await request(app).post('/api/auth/register').send({
                name: 'Test User',
                email: 'invalid-email',
                password: testPassword,
            });

            expect(response.statusCode).toBe(400);
            expect(response.body.message).toBe('Invalid input');
            expect(response.headers['set-cookie']).toBeUndefined();
        });

        it('should reject an already registered email address', async () => {
            const email = `duplicate+${randomUUID()}@example.com`;

            await request(app).post('/api/auth/register').send({
                name: 'First User',
                email,
                password: testPassword,
            });

            const response = await request(app).post('/api/auth/register').send({
                name: 'Second User',
                email,
                password: testPassword,
            });

            expect(response.statusCode).toBe(409);
            expect(response.headers['set-cookie']).toBeUndefined();
        });

        it('should normalize email addresses to lowercase', async () => {
            const email = `Test+${randomUUID()}@Example.com`;

            const response = await request(app).post('/api/auth/register').send({
                name: 'Test User',
                email,
                password: testPassword,
            });

            expect(response.statusCode).toBe(201);
            expect(response.body.user.email).toBe(email.toLowerCase());
        });
    });

    describe('Required fields and failed registration', () => {
        it('should reject registration when required fields are missing', async () => {
            const response = await request(app)
                .post('/api/auth/register')
                .send({
                    name: 'Test User',
                    email: `missing+${randomUUID()}@example.com`,
                });

            expect(response.statusCode).toBe(400);
            expect(response.body.message).toBe('Invalid input');
            expect(response.headers['set-cookie']).toBeUndefined();
        });

        it('should not create a user or issue an authentication cookie when registration fails', async () => {
            const email = `failed+${randomUUID()}@example.com`;

            const response = await request(app).post('/api/auth/register').send({
                name: 'Test User',
                email,
                password: 'short',
            });

            const user = await prisma.user.findUnique({
                where: { email },
            });

            expect(response.statusCode).toBe(400);
            expect(response.headers['set-cookie']).toBeUndefined();
            expect(user).toBeNull();
        });
    });

    describe('Password validation and security', () => {
        it('should reject passwords shorter than 8 characters', async () => {
            const response = await request(app)
                .post('/api/auth/register')
                .send({
                    name: 'Test User',
                    email: `short+${randomUUID()}@example.com`,
                    password: 'short',
                });

            expect(response.statusCode).toBe(400);
            expect(response.headers['set-cookie']).toBeUndefined();
        });

        it('should store the password as a bcrypt hash', async () => {
            const email = `hash+${randomUUID()}@example.com`;

            await request(app)
                .post('/api/auth/register')
                .send({
                    name: 'Test User',
                    email,
                    password: testPassword,
                });

            const user = await prisma.user.findUnique({
                where: { email },
            });

            expect(user).not.toBeNull();
            expect(user!.password).not.toBe(testPassword);
            expect(user!.password).toMatch(/^\$2[aby]\$/);
        });
    });
});