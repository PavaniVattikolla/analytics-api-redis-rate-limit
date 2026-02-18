const cacheService = require('../src/services/cacheService');

beforeAll(() => {
  cacheService.initRedis();
});

describe('cacheService', () => {
  test('set and get cache', async () => {
    const key = 'test:key';
    const val = { a: 1 };
    await cacheService.setCache(key, val, 1);
    const got = await cacheService.getCache(key);
    expect(got).toEqual(val);
  });

  test('invalidateAll clears data', async () => {
    const key = 'test:key2';
    await cacheService.setCache(key, { b: 2 }, 10);
    await cacheService.invalidateAll();
    const got = await cacheService.getCache(key);
    expect(got).toBeNull();
  });
});