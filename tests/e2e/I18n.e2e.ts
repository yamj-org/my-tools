import { expect, test } from '@playwright/test';

test.describe('I18n', () => {
  test.describe('Language switching', () => {
    test('switches the homepage from English to Vietnamese with the language link', async ({
      page,
    }) => {
      await page.goto('/');

      await expect(
        page.getByRole('heading', { level: 1, name: '7 small tools for your browser' }),
      ).toBeVisible();

      await page.getByRole('banner').getByRole('link', { name: 'Tiếng Việt' }).click();

      await expect(page).toHaveURL(/\/vi$/u);
      await expect(
        page.getByRole('heading', { level: 1, name: '7 công cụ nhỏ cho trình duyệt' }),
      ).toBeVisible();
    });

    test('switches a tool page with the dropdown', async ({ page }) => {
      await page.goto('/tools/text-diff');

      await page.getByLabel('Change language').selectOption('vi');

      await expect(page).toHaveURL(/\/vi\/tools\/text-diff$/u);
    });

    test('renders the Vietnamese homepage from the URL', async ({ page }) => {
      await page.goto('/vi');

      await expect(
        page.getByRole('heading', { level: 1, name: '7 công cụ nhỏ cho trình duyệt' }),
      ).toBeVisible();
    });
  });
});
