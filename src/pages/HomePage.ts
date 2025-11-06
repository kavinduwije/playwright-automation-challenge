import { Page, expect } from '@playwright/test';

export class HomePage {
  constructor(private page: Page) {}

  async goto(baseUrl: string) {
    await this.page.goto(baseUrl);
  }

  async assertHasTitle(fragment: string) {
    await expect(this.page).toHaveTitle(new RegExp(fragment, 'i'));
  }
}
