import request from 'supertest';
import { App } from '../../src/app';
import type { Env } from '../../src/config/env';

const testEnv: Env = {
  NODE_ENV: 'test',
  PORT: 5000,
  DATABASE_URL: 'postgresql://postgres:postgres@localhost:5432/test_db',
  CORS_ORIGIN: 'http://localhost:5173',
};

// Integration test for health check - required to know if the server is continuously running
describe('GET /api/health', () => {
  const { app } = new App(testEnv);

  it('should return 200 and status ok', async () => {
    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
  });
});
