import { expect, type Page } from '@playwright/test';

export async function waitForStability(page: Page, timeout = 3000) {
  try {
    await page.waitForLoadState('networkidle', { timeout });
  } catch {
    await page.waitForTimeout(1000);
  }
}

type CaptureOptions = {
  failOnErrors?: boolean;
};

type ConsoleMessage = {
  type: string;
  text: string;
};

export async function captureConsoleLogs(
  page: Page,
  label: string,
  action: () => Promise<void>,
  options: CaptureOptions = {}
) {
  const { failOnErrors = true } = options;
  const trackedTypes = new Set(['error', 'warning', 'log', 'info']);
  const messages: ConsoleMessage[] = [];

  const handler = (msg: any) => {
    if (!trackedTypes.has(msg.type())) return;
    messages.push({ type: msg.type(), text: msg.text() });
  };

  page.on('console', handler);
  try {
    await action();
    await waitForStability(page);
  } finally {
    page.off('console', handler);
  }

  if (messages.length === 0) {
    console.log(`[${label}] No console logs on this page.`);
  } else {
    for (const entry of messages) {
      if (entry.type === 'error') {
        console.error(`[${label}] console error: ${entry.text}`);
      } else {
        console.log(`[${label}] console ${entry.type}: ${entry.text}`);
      }
    }
  }

  const errors = messages.filter((entry) => entry.type === 'error');
  if (failOnErrors) {
    expect(errors, `Console errors detected on ${label}`).toEqual([]);
  }
  return { messages, errors };
}
