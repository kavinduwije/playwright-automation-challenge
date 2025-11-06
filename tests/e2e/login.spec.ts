import { test, expect } from '@playwright/test';
import { getRuntimeConfig } from '@src/utils/env';
import { LoginPage } from '@src/pages/LoginPage';

const { config } = getRuntimeConfig();
const LOGIN_PATH = '/fashionhub/login.html';
const USERNAME = process.env.USER_EMAIL || 'demouser';
const PASSWORD = process.env.USER_PASSWORD || 'fashion123';

test.describe('Test case 3 : As a customer, I want to verify I can log in to FashionHub Login', () => {
  
  test('User login to FashionHub Login by enter correct username and password', async ({ page }) => {

    const loginUrl = new URL(LOGIN_PATH, config.baseUrl).toString();
    const loginPage = new LoginPage(page);

    await loginPage.goto(loginUrl);
    await loginPage.fillCredentials(USERNAME, PASSWORD);
    await loginPage.submit();

    //Assert by checking the presence of a logout button after successful login
    await expect(page.getByRole('button', { name: /logout/i })).toBeVisible({
      timeout: 5000
    });

  });
});
