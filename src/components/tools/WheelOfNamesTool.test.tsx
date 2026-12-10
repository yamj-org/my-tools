import { NextIntlClientProvider } from 'next-intl';
import { beforeEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import messages from '@/locales/en.json';
import { WheelOfNamesTool } from './WheelOfNamesTool';

const renderTool = async () =>
  await render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <WheelOfNamesTool />
    </NextIntlClientProvider>,
  );

describe('Wheel of names tool', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('fills the wheel with the sample names', async () => {
    await renderTool();

    await expect.element(page.getByText('6 entries (min 2, max 200)')).toBeVisible();
    await expect.element(page.getByText('Chloe', { exact: true }).first()).toBeInTheDocument();
  });

  it('blocks spinning with fewer than two names', async () => {
    await renderTool();

    await page.getByLabelText('Names, one per line').fill('Solo');

    await expect
      .element(page.getByRole('button', { name: 'Spin the wheel' }).last())
      .toBeDisabled();
  });

  it('sorts names alphabetically', async () => {
    await renderTool();

    await page.getByLabelText('Names, one per line').fill('Cid\nann\nBob');
    await page.getByRole('button', { name: 'Sort A–Z' }).click();

    await expect.element(page.getByLabelText('Names, one per line')).toHaveValue('ann\nBob\nCid');
  });

  it('announces a winner from the list and records it', async () => {
    await renderTool();

    await page.getByLabelText('Names, one per line').fill('Ann\nBob');
    await page.getByRole('button', { name: 'Spin the wheel' }).last().click();

    const dialog = page.getByRole('dialog');

    await expect.element(dialog, { timeout: 8000 }).toBeVisible();
    await expect.element(dialog.getByText(/^(?:Ann|Bob)$/u)).toBeVisible();

    await dialog.getByRole('button', { name: 'Close' }).click();

    await expect.element(page.getByRole('listitem')).toHaveTextContent(/Ann|Bob/u);
  });
});
