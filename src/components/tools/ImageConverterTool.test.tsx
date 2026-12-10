import { NextIntlClientProvider } from 'next-intl';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import messages from '@/locales/en.json';
import { ImageConverterTool } from './ImageConverterTool';

const renderTool = async () =>
  await render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <ImageConverterTool />
    </NextIntlClientProvider>,
  );

const createPng = async (name: string) => {
  const canvas = new OffscreenCanvas(64, 48);
  const context = canvas.getContext('2d');

  if (!context) {
    throw new Error('Canvas is unavailable');
  }

  context.fillStyle = '#2563eb';
  context.fillRect(0, 0, 64, 48);

  return new File([await canvas.convertToBlob({ type: 'image/png' })], name, {
    type: 'image/png',
  });
};

describe('Image converter tool', () => {
  it('converts a PNG to WebP', async () => {
    await renderTool();

    await userEvent.upload(page.getByLabelText('Choose images'), [await createPng('logo.png')]);

    await expect.element(page.getByText('logo.webp')).toBeVisible();
    await expect.element(page.getByText(/· 64 × 48$/u)).toBeVisible();
    await expect.element(page.getByRole('button', { name: 'Download', exact: true })).toBeVisible();
  });

  it('converts to JPG when that format is chosen', async () => {
    await renderTool();

    await page.getByText('JPG', { exact: true }).click();
    await userEvent.upload(page.getByLabelText('Choose images'), [await createPng('photo.png')]);

    await expect.element(page.getByText('photo.jpg')).toBeVisible();
  });

  it('skips files that are not images', async () => {
    await renderTool();

    await userEvent.upload(page.getByLabelText('Choose images'), [
      new File(['hello'], 'notes.txt', { type: 'text/plain' }),
    ]);

    await expect.element(page.getByText(/1 file was skipped/u)).toBeVisible();
  });
});
