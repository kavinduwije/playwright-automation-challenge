import { test, expect } from '@playwright/test';
import { getRuntimeConfig } from '@src/utils/env';
import { captureConsoleLogs } from '../utils/console';

const { config, source } = getRuntimeConfig();

test.describe('Test case 1 : User navigate to each main tab in the website and will verify if there is any consol errorsCheck for console errors', () => {

  test('Check for console errors for each ahref', async ({ page }) => {

    await captureConsoleLogs(
      page,
      'Home',
      async () => {
        await page.goto(config.baseUrl, { waitUntil: 'domcontentloaded' });
      },
      { failOnErrors: false }
    );

    await captureConsoleLogs(
      page,
      'Account',
      async () => {
        const accountLink = page.getByRole('link', { name: /account/i });
        await expect(accountLink).toBeVisible();
        await accountLink.click();
      },
      { failOnErrors: false }
    );

    await captureConsoleLogs(
      page,
      'Clothing',
      async () => {
        const clothingLink = page.getByRole('link', { name: /clothing/i });
        await expect(clothingLink).toBeVisible();
        await clothingLink.click();
      },
      { failOnErrors: false }
    );

    await captureConsoleLogs(
      page,
      'Cart',
      async () => {
        const cartLink = page.getByRole('link', { name: /Shopping bag/i });
        await expect(cartLink).toBeVisible();
        await cartLink.click();
      },
      { failOnErrors: false }
    );

    await captureConsoleLogs(
      page,
      'About',
      async () => {
        const aboutLink = page.getByRole('link', { name: /about/i });
        await expect(aboutLink).toBeVisible();
        await aboutLink.click();
      },
      { failOnErrors: false }
    );
  });

});
