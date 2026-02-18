// src/services/metricsService.js

const { randomInt, randomFloat } = require('crypto');

// we'll generate data on module load
const dailyData = [];
const hourlyData = [];

// generate at least 4 months (~120 days) of daily data ending today
(function generateDaily() {
  const today = new Date();
  for (let i = 0; i < 150; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const iso = date.toISOString().slice(0, 10);
    dailyData.push({
      date: iso,
      users_active: randomInt(50, 500),
      page_views: randomInt(1000, 10000),
      revenue: parseFloat((randomFloat() * 1000).toFixed(2))
    });
  }
  // sort ascending by date
  dailyData.sort((a, b) => a.date.localeCompare(b.date));
})();

// generate hourly data for last 30 days (720 hours)
(function generateHourly() {
  const now = new Date();
  for (let i = 0; i < 720; i++) {
    const d = new Date(now);
    d.setHours(d.getHours() - i);
    hourlyData.push({
      timestamp: d.toISOString(),
      users_active: randomInt(5, 100),
      page_views: randomInt(100, 2000),
      revenue: parseFloat((randomFloat() * 50).toFixed(2))
    });
  }
  hourlyData.sort((a, b) => a.timestamp.localeCompare(b.timestamp));
})();

function filterByDate(arr, key, startDate, endDate) {
  return arr.filter(item => {
    const val = item[key];
    if (startDate && val < startDate) return false;
    if (endDate && val > endDate) return false;
    return true;
  });
}

function simulateDelay(ms = 100) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function getDailyMetrics(startDate, endDate) {
  // simulate heavy compute
  await simulateDelay(200);
  return filterByDate(dailyData, 'date', startDate, endDate);
}

async function getHourlyMetrics(startDate, endDate) {
  await simulateDelay(200);
  // although timestamps include time, filter on day boundaries using YYYY-MM-DD
  const start = startDate ? `${startDate}T00:00:00.000Z` : null;
  const end = endDate ? `${endDate}T23:59:59.999Z` : null;
  return filterByDate(hourlyData, 'timestamp', start, end);
}

module.exports = {
  getDailyMetrics,
  getHourlyMetrics
};
