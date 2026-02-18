// src/middleware/cacheMiddleware.js
const cacheService = require('../services/cacheService');

module.exports = async function cacheMiddleware(req, res, next) {
  // only GET analytics endpoints
  if (req.method !== 'GET') return next();
  const key = cacheService.generateCacheKey(req.method, req.path, req.query);
  try {
    const cached = await cacheService.getCache(key);
    if (cached) {
      res.set('X-Cache-Status', 'HIT');
      return res.json({ success: true, data: cached });
    }
    // store key on request for later
    req.cacheKey = key;
    return next();
  } catch (e) {
    console.error('cache middleware error', e);
    return next();
  }
};