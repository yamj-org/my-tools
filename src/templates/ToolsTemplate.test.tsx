import { NextIntlClientProvider } from 'next-intl';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import messages from '@/locales/en.json';
import { ToolsTemplate } from './ToolsTemplate';

describe('Tools template', () => {
  it('renders the navigation items inside the main navigation', async () => {
    await render(
      <NextIntlClientProvider locale="en" messages={messages}>
        <ToolsTemplate
          nav={
            <ul>
              <li>Tool 1</li>
              <li>Tool 2</li>
            </ul>
          }
        >
          {null}
        </ToolsTemplate>
      </NextIntlClientProvider>,
    );

    const nav = page.getByRole('navigation', { name: 'Main navigation' });

    expect(nav.getByRole('listitem').elements()).toHaveLength(2);
  });

  it('renders the page content in the main landmark', async () => {
    await render(
      <NextIntlClientProvider locale="en" messages={messages}>
        <ToolsTemplate nav={null}>Tool content</ToolsTemplate>
      </NextIntlClientProvider>,
    );

    await expect.element(page.getByRole('main')).toHaveTextContent('Tool content');
  });

  it('links to github.com/nguyenduc2710 in the footer', async () => {
    await render(
      <NextIntlClientProvider locale="en" messages={messages}>
        <ToolsTemplate nav={null}>{null}</ToolsTemplate>
      </NextIntlClientProvider>,
    );

    const copyrightLink = page.getByText(/© /u).getByRole('link');

    await expect.element(copyrightLink).toHaveAttribute('href', 'https://github.com/nguyenduc2710');
  });
});
