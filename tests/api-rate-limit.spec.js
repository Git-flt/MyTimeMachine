const { test, expect } = require('@playwright/test');

const BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:18091';

test('wall rate limit returns 429 on second immediate post', async ({ request }) => {
  const first = await request.post(`${BASE_URL}/api/wall`, {
    data: { author: 'RateBot', text: 'first wall post' }
  });
  expect(first.status()).toBe(201);

  const second = await request.post(`${BASE_URL}/api/wall`, {
    data: { author: 'RateBot', text: 'second wall post too fast' }
  });
  expect(second.status()).toBe(429);
  const body = await second.json();
  expect(body.error.code).toBe('RATE_LIMITED');
});

test('chat rate limit returns 429 on second immediate message', async ({ request }) => {
  const first = await request.post(`${BASE_URL}/api/chat`, {
    data: { name: 'RateBot', msg: 'first chat message' }
  });
  expect(first.status()).toBe(201);

  const second = await request.post(`${BASE_URL}/api/chat`, {
    data: { name: 'RateBot', msg: 'second chat too fast' }
  });
  expect(second.status()).toBe(429);
  const body = await second.json();
  expect(body.error.code).toBe('RATE_LIMITED');
});
