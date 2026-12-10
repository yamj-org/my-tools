import { NextIntlClientProvider } from 'next-intl';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import messages from '@/locales/en.json';
import { TextDiffTool } from './TextDiffTool';

const renderTool = async () =>
  await render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <TextDiffTool />
    </NextIntlClientProvider>,
  );

describe('Text diff tool', () => {
  it('highlights an added word', async () => {
    await renderTool();

    await page.getByLabelText('Original text').fill('the quick fox');
    await page.getByLabelText('Changed text').fill('the quick brown fox');

    await expect.element(page.getByText('1 added')).toBeVisible();
    await expect.element(page.getByText('0 removed')).toBeVisible();
  });

  it('reports identical texts', async () => {
    await renderTool();

    await page.getByLabelText('Original text').fill('same');
    await page.getByLabelText('Changed text').fill('same');

    await expect.element(page.getByText('The texts are identical.')).toBeVisible();
  });

  it('counts the words of each text', async () => {
    await renderTool();

    await page.getByLabelText('Original text').fill('one two three');

    await expect.element(page.getByText('Words').first()).toBeVisible();
    await expect.element(page.getByRole('definition').first()).toHaveTextContent('3');
  });
});
