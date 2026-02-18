// src/middleware/rateLimitMiddleware.js
const { client } = require('../services/cacheService');

const WINDOW_SECONDS = parseInt(process.env.RATE_LIMIT_WINDOW_SECONDS || '60', 10);
const MAX_REQUESTS = parseInt(process.env.RATE_LIMIT_REQUESTS || '10', 10);

module.exports = async function rateLimit(req, res, next) {
  try {
    // identify client
    const id = req.client_id || req.ip;
    const key = `rate_limit:${id}`;
    const now = Date.now();
    const windowStart = now - WINDOW_SECONDS * 1000;

    // use sorted set
    // add current timestamp
    await client.zAdd(key, [{ score: now, value: now.toString() }]);
    // remove entries older than window
    await client.zRemRangeByScore(key, 0, windowStart);
    // get count
    const count = await client.zCard(key);
    // set expiry to windowSeconds
    await client.expire(key, WINDOW_SECONDS);

    const remaining = Math.max(0, MAX_REQUESTS - count);
    res.set('X-RateLimit-Limit', MAX_REQUESTS);
    res.set('X-RateLimit-Remaining', remaining);

    if (count > MAX_REQUESTS) {
      const retryAfter = WINDOW_SECONDS; // simple
      res.set('Retry-After', retryAfter);
      return res.status(429).json({ success: false, error: 'Too Many Requests' });
    }
    return next();
  } catch (err) {
    // if redis fails we allow request
    console.error('rate limit error', err);
    return next();
  }
};