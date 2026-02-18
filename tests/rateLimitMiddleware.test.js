const rateLimit = require('../src/middleware/rateLimitMiddleware');
const cacheService = require('../src/services/cacheService');

function makeMock() {
  const req = { client_id: 'test', ip: '127.0.0.1' };
  const res = {
    headers: {},
    set(name, val) { this.headers[name] = val; },
    status(code) { this.statusCode = code; return this; },
    json(obj) { this.body = obj; }
  };
  return { req, res };
}

describe('rateLimitMiddleware', () => {
  beforeAll(() => {
    cacheService.initRedis();
  });

  beforeEach(async () => {
    // flush redis to reset limit
    await cacheService.client.flushDb();
  });

  test('allows under limit and sets headers', async () => {
    const { req, res } = makeMock();
    const next = jest.fn();
    for (let i = 0; i < 3; i++) {
      await rateLimit(req, res, next);
    }
    expect(next).toHaveBeenCalled();
    expect(res.headers['X-RateLimit-Limit']).toBeDefined();
    expect(res.headers['X-RateLimit-Remaining']).toBeDefined();
    expect(res.statusCode).toBeUndefined();
  });

  test('blocks after limit', async () => {
    const { req, res } = makeMock();
    const next = jest.fn();
    const limit = parseInt(process.env.RATE_LIMIT_REQUESTS || '10', 10);
    for (let i = 0; i < limit + 2; i++) {
      await rateLimit(req, res, next);
    }
    expect(res.statusCode).toBe(429);
    expect(res.body).toEqual({ success: false, error: 'Too Many Requests' });
    expect(res.headers['Retry-After']).toBeDefined();
  });
});