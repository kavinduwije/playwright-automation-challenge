import { Page } from '@playwright/test';

export class LoginPage {
  readonly USERNAME_SELECTOR = '#username';
  readonly PASSWORD_SELECTOR = '#password';
  readonly SUBMIT_SELECTOR = '[type="submit"]';

  constructor(private page: Page) {}

  async goto(url: string) {

    await this.page.goto(url, { waitUntil: 'domcontentloaded' });
    
  }

  async fillCredentials(username: string, password: string) {
    await this.page.locator(this.USERNAME_SELECTOR).fill(username);
    await this.page.locator(this.PASSWORD_SELECTOR).fill(password);
  }

  async submit() {
    await this.page.locator(this.SUBMIT_SELECTOR).click();
  }
}
