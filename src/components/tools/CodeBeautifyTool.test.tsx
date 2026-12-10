import { NextIntlClientProvider } from 'next-intl';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import messages from '@/locales/en.json';
import { CodeBeautifyTool } from './CodeBeautifyTool';

const renderTool = async () =>
  await render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <CodeBeautifyTool />
    </NextIntlClientProvider>,
  );

describe('Code beautify tool', () => {
  it('formats JavaScript when the button is clicked', async () => {
    await renderTool();

    await page.getByLabelText('Source code').fill('if(a){b()}');
    await page.getByRole('button', { name: 'Beautify' }).click();

    await expect.element(page.getByLabelText('Formatted code')).toHaveValue('if (a) {\n  b()\n}\n');
  });

  it('formats CSS with Ctrl + Enter and four-space indentation', async () => {
    await renderTool();

    await page.getByText('CSS', { exact: true }).click();
    await page.getByLabelText('Indentation').selectOptions('4');
    await page.getByLabelText('Source code').fill('a{color:red}');
    await userEvent.keyboard('{Control>}{Enter}{/Control}');

    await expect
      .element(page.getByLabelText('Formatted code'))
      .toHaveValue('a {\n    color: red\n}\n');
  });
});
