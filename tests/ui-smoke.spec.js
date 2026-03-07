const { test, expect } = require('@playwright/test');

const BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:8090';

test('homepage loads and theme toggle works', async ({ page }) => {
  await page.goto(`${BASE_URL}/index.html`);
  await expect(page).toHaveTitle(/MyTimeMachine/);

  const body = page.locator('body');
  const before = await body.evaluate(el => el.classList.contains('dark'));
  await page.click('#themeToggle');
  const after = await body.evaluate(el => el.classList.contains('dark'));

  expect(after).not.toBe(before);
});

test('decade filter works', async ({ page }) => {
  await page.goto(`${BASE_URL}/pages/decades.html`);
  await page.waitForSelector('#decadeDocs .card');

  const before = await page.locator('#decadeDocs .card').count();
  await page.selectOption('#topicFilter', '热血');
  await page.waitForTimeout(100);
  const after = await page.locator('#decadeDocs .card').count();

  expect(before).toBeGreaterThan(0);
  expect(after).toBeGreaterThan(0);
  expect(after).toBeLessThanOrEqual(before);
});
