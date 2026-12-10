import { expect, test } from '@playwright/test';

test.describe('I18n', () => {
  test.describe('Language switching', () => {
    test('switches the homepage from English to Vietnamese with the dropdown', async ({ page }) => {
      await page.goto('/');

      await expect(page.getByRole('heading', { name: 'All tools' })).toBeVisible();

      await page.getByLabel('Change language').selectOption('vi');

      await expect(page.getByRole('heading', { name: 'Tất cả công cụ' })).toBeVisible();
    });

    test('renders the Vietnamese homepage from the URL', async ({ page }) => {
      await page.goto('/vi');

      await expect(page.getByRole('heading', { name: 'Tất cả công cụ' })).toBeVisible();
    });
  });
});
