import type { Locator, Page } from '@playwright/test';

export async function reviewScreenshot(
  target: Page | Locator,
  options: Parameters<Page['screenshot']>[0],
): Promise<void> {
  if (process.env['E2E_SCREENSHOTS'] !== '1') return;
  await target.screenshot({ animations: 'disabled', ...options });
}
