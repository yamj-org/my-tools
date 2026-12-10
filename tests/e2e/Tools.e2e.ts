import { expect, test } from '@playwright/test';

const TOOL_PAGES = [
  { path: '/tools/qr-code-generator', title: 'QR code generator' },
  { path: '/tools/image-converter', title: 'PNG ↔ WebP converter' },
  { path: '/tools/what-is-my-ip', title: 'What is my IP address' },
  { path: '/tools/wheel-of-names', title: 'Wheel of names' },
  { path: '/tools/text-diff', title: 'Text diff and word count' },
  { path: '/tools/js-beautify', title: 'JS, CSS and HTML beautifier' },
  { path: '/tools/markdown-editor', title: 'Markdown editor' },
];

test.describe('Tools', () => {
  test.describe('Hub', () => {
    test('lists every tool as a card', async ({ page }) => {
      await page.goto('/');

      await expect(page.getByRole('main').getByRole('link')).toHaveCount(TOOL_PAGES.length);
    });

    test('opens a tool from the sidebar', async ({ page }) => {
      await page.goto('/');

      await page
        .getByRole('navigation', { name: 'Main navigation' })
        .getByRole('link', { name: 'Text diff' })
        .click();

      await expect(page).toHaveURL(/\/tools\/text-diff$/u);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Text diff and word count');
    });
  });

  test.describe('Tool pages', () => {
    for (const tool of TOOL_PAGES) {
      test(`renders the ${tool.title} page`, async ({ page }) => {
        await page.goto(tool.path);

        await expect(page.getByRole('heading', { level: 1 })).toHaveText(tool.title);
        await expect(page).toHaveTitle(`${tool.title} | MyToolkits`);
      });
    }
  });

  test.describe('Interactions', () => {
    test('highlights an inserted word in the text diff', async ({ page }) => {
      await page.goto('/tools/text-diff');

      await page.getByLabel('Original text').fill('hello world');
      await page.getByLabel('Changed text').fill('hello brave world');

      await expect(page.getByText('1 added')).toBeVisible();
    });

    test('downloads the QR code as PNG', async ({ page }) => {
      await page.goto('/tools/qr-code-generator');

      await expect(page.getByRole('img', { name: 'Generated QR code' })).toBeVisible();

      const downloadPromise = page.waitForEvent('download');
      await page.getByRole('button', { name: 'PNG' }).click();
      const download = await downloadPromise;

      expect(download.suggestedFilename()).toBe('qr-code.png');
    });

    test('rejects an invalid IP lookup', async ({ page }) => {
      await page.goto('/tools/what-is-my-ip');

      await page.getByLabel('Look up an IP address').fill('not-an-ip');
      await page.getByRole('button', { name: 'Look up' }).click();

      await expect(page.getByText('Invalid IP address')).toBeVisible();
    });

    test('beautifies JavaScript', async ({ page }) => {
      await page.goto('/tools/js-beautify');

      await page.getByLabel('Source code').fill('if(a){b()}');
      await page.getByRole('button', { name: 'Beautify' }).click();

      await expect(page.getByLabel('Formatted code')).toHaveValue('if (a) {\n  b()\n}\n');
    });
  });

  test.describe('Image converter', () => {
    test('converts a PNG to WebP in the browser', async ({ page }) => {
      await page.goto('/tools/image-converter');

      await page.getByLabel('Choose images').setInputFiles('public/favicon-32x32.png');

      await expect(page.getByText('favicon-32x32.webp')).toBeVisible();

      const downloadPromise = page.waitForEvent('download');
      await page.getByRole('button', { name: 'Download', exact: true }).click();
      const download = await downloadPromise;

      expect(download.suggestedFilename()).toBe('favicon-32x32.webp');
    });
  });

  test.describe('API', () => {
    test('returns 400 for an invalid IP', async ({ request }) => {
      const response = await request.get('/api/ip?ip=nope');

      expect(response.status()).toBe(400);
    });

    test('reports a loopback caller as private', async ({ request }) => {
      const response = await request.get('/api/ip', {
        headers: { 'x-forwarded-for': '127.0.0.1' },
      });

      expect(await response.json()).toMatchObject({ ip: '127.0.0.1', isPrivate: true, geo: null });
    });
  });
});
