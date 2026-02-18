// src/services/cacheService.js
const redis = require('redis');

let client;

function initRedis() {
  if (!client) {
    const url = process.env.REDIS_URL || 'redis://localhost:6379';
    client = redis.createClient({ url });
    client.on('error', err => console.error('Redis error', err));
    client.connect().catch(err => console.error('Redis connect failed', err));
  }
  return client;
}

function generateCacheKey(method, path, query) {
  const params = [];
  if (query) {
    // sort keys to make deterministic
    Object.keys(query)
      .sort()
      .forEach(k => {
        params.push(`${k}=${query[k]}`);
      });
  }
  return `${method}:${path}${params.length ? '?' + params.join('&') : ''}`;
}

async function getCache(key) {
  const c = initRedis();
  const data = await c.get(key);
  return data ? JSON.parse(data) : null;
}

async function setCache(key, value, ttlSeconds) {
  const c = initRedis();
  await c.set(key, JSON.stringify(value), {
    EX: ttlSeconds
  });
}

async function invalidateAll() {
  const c = initRedis();
  await c.flushDb();
}

module.exports = {
  initRedis,
  generateCacheKey,
  getCache,
  setCache,
  invalidateAll,
  get client() {
    return initRedis();
  }
};