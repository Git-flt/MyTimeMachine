const { test, expect } = require('@playwright/test');

const BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:8091';

test('wall post updates list in mock-api-http mode', async ({ page }) => {
  await page.goto(`${BASE_URL}/index.html?source=mock-api-http`);
  await page.waitForSelector('#wallForm');

  await page.fill('#wallAuthor', 'ContractBot');
  await page.fill('#wallText', 'hello contract');
  await page.click('#wallForm button[type="submit"]');

  await expect(page.locator('#wallList .wall-item').first()).toContainText('ContractBot');
  await expect(page.locator('#wallList .wall-item').first()).toContainText('hello contract');
});
