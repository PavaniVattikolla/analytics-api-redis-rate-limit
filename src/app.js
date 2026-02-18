// src/app.js
require('dotenv').config();
const express = require('express');
const metricsRouter = require('./routes/metrics');
const authMiddleware = require('./middleware/authMiddleware');
const rateLimitMiddleware = require('./middleware/rateLimitMiddleware');
const cacheMiddleware = require('./middleware/cacheMiddleware');
const cacheService = require('./services/cacheService');

const app = express();
app.use(express.json());

// initialize redis client early
cacheService.initRedis();

// health endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// apply rate limit and cache for metrics routes
app.use('/api/v1/metrics', rateLimitMiddleware, cacheMiddleware, metricsRouter);

// cache invalidation endpoint with auth
app.post('/api/v1/cache/invalidate', authMiddleware, async (req, res, next) => {
  try {
    await cacheService.invalidateAll();
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

// error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ success: false, error: 'Internal Server Error' });
});

const port = process.env.PORT || 8080;
if (require.main === module) {
  app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
  });
}

module.exports = app;