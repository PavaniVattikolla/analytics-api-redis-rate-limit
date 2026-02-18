const request = require('supertest');
const app = require('../src/app');
const cacheService = require('../src/services/cacheService');

beforeAll(() => {
  cacheService.initRedis();
});

beforeEach(async () => {
  await cacheService.invalidateAll();
});

describe('integration tests', () => {
  test('metrics endpoint caching behavior', async () => {
    const query = { start_date: '2023-01-01', end_date: '2023-01-05' };
    const first = await request(app).get('/api/v1/metrics/daily').query(query);
    expect(first.statusCode).toBe(200);
    expect(first.headers['x-cache-status']).toBe('MISS');

    const second = await request(app).get('/api/v1/metrics/daily').query(query);
    expect(second.statusCode).toBe(200);
    expect(second.headers['x-cache-status']).toBe('HIT');
  });

  test('cache invalidation works', async () => {
    const query = { start_date: '2023-01-01', end_date: '2023-01-05' };
    await request(app).get('/api/v1/metrics/daily').query(query);
    // ensure in cache
    const hit = await request(app).get('/api/v1/metrics/daily').query(query);
    expect(hit.headers['x-cache-status']).toBe('HIT');

    // invalidate with wrong key
    const bad = await request(app).post('/api/v1/cache/invalidate');
    expect(bad.statusCode).toBe(401);

    const ok = await request(app)
      .post('/api/v1/cache/invalidate')
      .set('X-API-Key', process.env.API_KEY || 'your_super_secret_api_key_123');
    expect(ok.statusCode).toBe(200);

    const after = await request(app).get('/api/v1/metrics/daily').query(query);
    expect(after.headers['x-cache-status']).toBe('MISS');
  });

  test('rate limiting works', async () => {
    const limit = parseInt(process.env.RATE_LIMIT_REQUESTS || '10', 10);
    let lastRes;
    for (let i = 0; i < limit + 1; i++) {
      lastRes = await request(app).get('/api/v1/metrics/daily');
    }
    expect(lastRes.statusCode).toBe(429);
    expect(lastRes.headers['x-ratelimit-limit']).toBeDefined();
    expect(lastRes.headers['retry-after']).toBeDefined();
  });

  test('health check returns ok', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});