// src/routes/metrics.js
const express = require('express');
const router = express.Router();
const metricsService = require('../services/metricsService');

// helper validation
function isValidDate(str) {
  // yyyy-mm-dd
  return /^\d{4}-\d{2}-\d{2}$/.test(str) && !isNaN(new Date(str).getTime());
}

function validateRange(start, end) {
  if (start && !isValidDate(start)) return 'start_date invalid';
  if (end && !isValidDate(end)) return 'end_date invalid';
  if (start && end && start > end) return 'start_date must be <= end_date';
  return null;
}

router.get('/daily', async (req, res, next) => {
  try {
    const { start_date, end_date } = req.query;
    const err = validateRange(start_date, end_date);
    if (err) {
      return res.status(400).json({ success: false, error: err });
    }

    const data = await metricsService.getDailyMetrics(start_date, end_date);
    // store to cache if middleware provided a key
    if (req.cacheKey) {
      const ttl = parseInt(process.env.CACHE_TTL_SECONDS || '300', 10);
      await require('../services/cacheService').setCache(req.cacheKey, data, ttl);
      res.set('X-Cache-Status', 'MISS');
    }
    res.json({ success: true, data });
  } catch (e) {
    next(e);
  }
});

router.get('/hourly', async (req, res, next) => {
  try {
    const { start_date, end_date } = req.query;
    const err = validateRange(start_date, end_date);
    if (err) {
      return res.status(400).json({ success: false, error: err });
    }

    const data = await metricsService.getHourlyMetrics(start_date, end_date);
    if (req.cacheKey) {
      const ttl = parseInt(process.env.CACHE_TTL_SECONDS || '300', 10);
      await require('../services/cacheService').setCache(req.cacheKey, data, ttl);
      res.set('X-Cache-Status', 'MISS');
    }
    res.json({ success: true, data });
  } catch (e) {
    next(e);
  }
});

module.exports = router;