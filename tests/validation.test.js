const request = require('supertest');
const app = require('../src/app');

describe('validation', () => {
  test('rejects invalid date format', async () => {
    const res = await request(app).get('/api/v1/metrics/daily').query({ start_date: '2023-99-99' });
    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });
  test('rejects start > end', async () => {
    const res = await request(app).get('/api/v1/metrics/daily').query({ start_date: '2023-02-02', end_date: '2023-01-01' });
    expect(res.statusCode).toBe(400);
  });
});