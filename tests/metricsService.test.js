const { getDailyMetrics, getHourlyMetrics } = require('../src/services/metricsService');

describe('metricsService', () => {
  test('getDailyMetrics returns array and filters by date', async () => {
    const all = await getDailyMetrics();
    expect(Array.isArray(all)).toBe(true);
    // pick range end of array
    const first = all[0];
    const last = all[all.length - 1];

    const filtered = await getDailyMetrics(first.date, first.date);
    expect(filtered.length).toBeGreaterThan(0);
    expect(filtered.every(item => item.date === first.date)).toBe(true);
  });

  test('getHourlyMetrics returns array and filters by date', async () => {
    const all = await getHourlyMetrics();
    expect(Array.isArray(all)).toBe(true);
    const first = all[0];
    const d = new Date(first.timestamp).toISOString().slice(0, 10);

    const filtered = await getHourlyMetrics(d, d);
    expect(filtered.every(item => item.timestamp.startsWith(d))).toBe(true);
  });
});