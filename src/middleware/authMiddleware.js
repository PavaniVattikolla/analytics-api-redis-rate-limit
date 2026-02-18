// src/middleware/authMiddleware.js

module.exports = function apiKeyAuth(req, res, next) {
  const provided = req.header('X-API-Key');
  const expected = process.env.API_KEY;
  if (!provided || provided !== expected) {
    return res.status(401).json({ success: false, error: 'Unauthorized' });
  }
  // attach client id for rate limiter
  req.client_id = provided;
  next();
};