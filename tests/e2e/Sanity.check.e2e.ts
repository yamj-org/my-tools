import { expect, test } from '@playwright/test';

// Tests ending with `.check.e2e.ts` can also run against deployed environments as monitoring checks.

test.describe('Sanity', () => {
  test.describe('Static pages', () => {
    test('displays the homepage', async ({ page }) => {
      await page.goto('/');

      await expect(
        page.getByRole('heading', { level: 1, name: '7 small tools for your browser' }),
      ).toBeVisible();
    });
  });
});
