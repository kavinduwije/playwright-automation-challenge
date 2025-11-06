import { test, expect } from '@playwright/test';
import { getRuntimeConfig } from '@src/utils/env';

const { config } = getRuntimeConfig();

const linksToCheck = [
  { label: 'Home', path: '/fashionhub/' },
  { label: 'Account', path: '/fashionhub/account.html' },
  { label: 'Clothing', path: '/fashionhub/products.html' },
  { label: 'Shopping bag', path: '/fashionhub/cart.html' },
  { label: 'About', path: '/fashionhub/about.html' }
];

test.describe('Test case 2 : As a tester, I want to check if a page is returning the expected status code', () => {

  test('primary navigation responds with 2xx/3xx status codes', async ({ page }) => {

    for (const { label, path } of linksToCheck) {
      await test.step(`Validate ${label}`, async () => {
        const target = new URL(path, config.baseUrl).toString();
        const response = await page.request.get(target);
        const status = response.status();

        console.log(`Checked ${label} (${target}) -> ${status}`);

        expect(status, `${label} should respond with 2xx or 3xx`).toBeGreaterThanOrEqual(200);
        expect(status, `${label} should not respond with 4xx/5xx`).toBeLessThan(400);
        
      });
    }
  });
});
