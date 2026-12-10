const { test } = require('node:test');
const assert = require('node:assert/strict');
const { calculateTotals } = require('../dist/orders/pricing');

test('computes standard checkout totals and supported discount', () => {
  assert.deepEqual(calculateTotals([{ price: 1000, qty: 2 }], 'FSWD10', 'standard'), {
    subtotal: 2000, discount: 200, shipping: 150, total: 1950,
  });
});

test('computes express shipping without mutating cart inputs', () => {
  const items = [{ price: 500, qty: 1 }];
  const result = calculateTotals(items, undefined, 'express');
  assert.equal(result.total, 850);
  assert.deepEqual(items, [{ price: 500, qty: 1 }]);
});

test('PostgreSQL integration tests require a throw-away TEST_DATABASE_URL', { skip: !process.env.TEST_DATABASE_URL }, async () => {
  process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
  process.env.DB_SYNCHRONIZE = 'true';
  process.env.FLOW_LOG = 'off';
  const { createApplication } = require('../dist/main');
  const request = require('supertest');
  const app = await createApplication();
  await app.init();
  try {
    const response = await request(app.getHttpServer()).get('/api/products').expect(200);
    assert.ok(response.body.data.length > 0);
  } finally {
    await app.close();
  }
});
