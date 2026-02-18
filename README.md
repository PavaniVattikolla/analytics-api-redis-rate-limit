# Analytics API with Redis Caching & Rate Limiting

## 📘 Project Description
This repository contains a Node.js/Express backend service that exposes analytics metrics endpoints with Redis caching and a distributed rate limiter. It simulates data for daily/hourly metrics and demonstrates cache-aside behavior and API key authentication.

## 🏗 Architecture Overview
- **Express** handles routing and middleware.
- **Mock data service** generates daily/hourly metrics.
- **Redis** serves as a cache and as the storage layer for rate limiting state.
- **Middleware** layers include authentication, caching, and rate limiting.
- **Docker Compose** orchestrates the API and Redis containers with health checks.

## 🚀 Setup Instructions
1. Clone repository:
   ```bash
   git clone <repo-url>
   cd analytics-api-redis-rate-limit
   ```
2. Copy `.env.example` to `.env` and adjust values as needed.
3. Build and start containers:
   ```bash
   docker-compose up --build -d
   ```
4. Verify services are healthy:
   ```bash
   docker-compose ps
   ```

## 🧩 API Documentation
### GET /api/v1/metrics/daily
Retrieve daily metrics. Query params `start_date` and `end_date` (YYYY-MM-DD) are optional.

### GET /api/v1/metrics/hourly
Retrieve hourly metrics. Same query parameters.

### POST /api/v1/cache/invalidate
Clears all cached data. Requires header `X-API-Key`.

### GET /health
Simple health check.

Response format on success:
```json
{ "success": true, "data": [...] }
```
Error format:
```json
{ "success": false, "error": "message" }
```

## ⚙ Environment Variables
- `PORT` - API listening port (default 8080)
- `REDIS_URL` - connection string for Redis
- `API_KEY` - secret key for auth
- `CACHE_TTL_SECONDS` - TTL for cached entries
- `RATE_LIMIT_REQUESTS` - number of requests allowed per window
- `RATE_LIMIT_WINDOW_SECONDS` - window size in seconds

## 🧪 Testing Instructions
Tests are written with Jest/Supertest. They run inside the Docker environment.

1. Start services (see setup above).
2. Run:
   ```bash
   docker-compose exec api npm test
   ```

## 📦 Docker Usage
Use `docker-compose up --build -d` to start the system. API listens at `http://localhost:8080`.

## 📄 Further Information
Detailed architecture, diagrams, and additional documentation may be added as needed.
