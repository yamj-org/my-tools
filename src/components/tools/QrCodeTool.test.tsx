import { NextIntlClientProvider } from 'next-intl';
import { beforeEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import messages from '@/locales/en.json';
import { QrCodeTool } from './QrCodeTool';

const renderTool = async () =>
  await render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <QrCodeTool />
    </NextIntlClientProvider>,
  );

describe('QR code tool', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders a QR code for the example URL', async () => {
    await renderTool();

    await expect.element(page.getByRole('img', { name: 'Generated QR code' })).toBeVisible();
  });

  it('asks for the network name before drawing a WiFi code', async () => {
    await renderTool();

    await page.getByText('WiFi', { exact: true }).click();

    await expect.element(page.getByText('Fill in the fields to create a QR code.')).toBeVisible();

    await page.getByLabelText('Network name (SSID)').fill('Office');

    await expect.element(page.getByRole('img', { name: 'Generated QR code' })).toBeVisible();
  });

  it('reports content that is too long', async () => {
    await renderTool();

    await page.getByText('Text', { exact: true }).click();
    await page.getByRole('textbox', { name: 'Text' }).fill('x'.repeat(4000));

    await expect.element(page.getByText('The content is too long for a QR code.')).toBeVisible();
  });

  it('saves the current code to the history', async () => {
    await renderTool();

    await page.getByRole('button', { name: 'Save' }).click();

    await expect
      .element(page.getByRole('button', { name: /https:\/\/example\.com/u }))
      .toBeVisible();
    expect(localStorage.getItem('mytoolkits:qr-history')).toContain('https://example.com');
  });
});
