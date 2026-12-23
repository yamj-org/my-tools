import { NextIntlClientProvider } from 'next-intl';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import messages from '@/locales/en.json';
import { ImageMetadataRemoverTool } from './ImageMetadataRemoverTool';

describe('Image metadata remover tool', () => {
  it('toggles color profile retention and removes metadata from a selected image', async () => {
    await render(
      <NextIntlClientProvider locale="en" messages={messages}>
        <ImageMetadataRemoverTool />
      </NextIntlClientProvider>,
    );
    const profile = page.getByRole('checkbox', { name: 'Keep color profile' });
    await expect.element(profile).toBeChecked();
    await profile.click();
    await expect.element(profile).not.toBeChecked();

    const canvas = new OffscreenCanvas(8, 8);
    canvas.getContext('2d')?.fillRect(0, 0, 8, 8);
    const png = await canvas.convertToBlob();
    await userEvent.upload(page.getByLabelText('Choose images'), [
      new File([png], 'sample.png', { type: 'image/png' }),
      new File(['invalid'], 'broken.png', { type: 'image/png' }),
    ]);

    await expect.element(page.getByText('Could not process this file')).toBeVisible();
    await expect.element(page.getByText('sample.png')).toBeVisible();
    await page.getByRole('button', { name: 'Remove metadata' }).click();
    await expect.element(page.getByRole('button', { name: 'Download', exact: true })).toBeVisible();
  });
});
