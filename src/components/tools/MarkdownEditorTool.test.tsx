import { NextIntlClientProvider } from 'next-intl';
import { beforeEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';
import messages from '@/locales/en.json';
import { MarkdownEditorTool } from './MarkdownEditorTool';

const renderTool = async () =>
  await render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <MarkdownEditorTool />
    </NextIntlClientProvider>,
  );

describe('Markdown editor tool', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders the sample document on first visit', async () => {
    await renderTool();

    const preview = page.getByRole('article', { name: 'Preview' });

    await expect
      .element(preview.getByRole('heading', { name: 'Welcome to the Markdown editor' }))
      .toBeVisible();
  });

  it('previews typed Markdown as HTML', async () => {
    await renderTool();

    await page.getByLabelText('Markdown source').fill('## Hello\n\n**bold**');

    const preview = page.getByRole('article', { name: 'Preview' });

    await expect.element(preview.getByRole('heading', { name: 'Hello' })).toBeVisible();
    await expect.element(preview.getByText('bold')).toHaveProperty('tagName', 'STRONG');
  });

  it('strips scripts from the preview', async () => {
    await renderTool();

    await page.getByLabelText('Markdown source').fill('<img src=x onerror="alert(1)">');

    const image = page.getByRole('article', { name: 'Preview' }).getByRole('img');

    await expect.element(image).not.toHaveAttribute('onerror');
  });

  it('restores the saved draft', async () => {
    localStorage.setItem('mytoolkits:markdown-draft', 'Saved draft');

    await renderTool();

    await expect.element(page.getByLabelText('Markdown source')).toHaveValue('Saved draft');
  });
});
