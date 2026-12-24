import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clearDashboardHistory, dashboardHistoryCache } from './dashboardHistoryCache.ts';

void test('logout clears both histories and changes the generation even for the same user', () => {
  const source = { load: async () => ({ items: [], hasMore: false }) };
  dashboardHistoryCache.sourceUserId = 'returning-user';
  dashboardHistoryCache.students.set('returning-user', source);
  dashboardHistoryCache.judges.set('returning-user', source);
  const generation = dashboardHistoryCache.sessionGeneration;

  clearDashboardHistory();

  assert.equal(dashboardHistoryCache.sourceUserId, undefined);
  assert.equal(dashboardHistoryCache.students.size, 0);
  assert.equal(dashboardHistoryCache.judges.size, 0);
  assert.equal(dashboardHistoryCache.sessionGeneration, generation + 1);

  dashboardHistoryCache.sourceUserId = 'returning-user';
  clearDashboardHistory();
  assert.equal(dashboardHistoryCache.sessionGeneration, generation + 2);
});
