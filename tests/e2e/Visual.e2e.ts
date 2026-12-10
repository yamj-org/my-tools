import { expect, takeSnapshot, test } from '@chromatic-com/playwright';

test.describe('Visual testing', () => {
  test.describe('Static pages', () => {
    test('takes a screenshot of the homepage', async ({ page }, testInfo) => {
      await page.goto('/');

      await expect(page.getByRole('heading', { name: 'All tools' })).toBeVisible();

      await takeSnapshot(page, testInfo);
    });

    test('takes a screenshot of the Vietnamese homepage', async ({ page }, testInfo) => {
      await page.goto('/vi');

      await expect(page.getByRole('heading', { name: 'Tất cả công cụ' })).toBeVisible();

      await takeSnapshot(page, testInfo);
    });
  });
});
