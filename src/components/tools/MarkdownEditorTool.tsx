'use client';

import type { LucideIcon } from 'lucide-react';
import {
  Bold,
  Code,
  Download,
  Heading2,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Strikethrough,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { CopyButton } from '@/components/ui/CopyButton';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import type { TextEdit } from '@/libs/tools/MarkdownEdit';
import { prefixLines, wrapSelection } from '@/libs/tools/MarkdownEdit';
import { renderMarkdown } from '@/libs/tools/MarkdownRender';
import { getTextStats } from '@/libs/tools/TextStats';
import { downloadFile } from '@/utils/Download';

const STORAGE_KEY = 'mytoolkits:markdown-draft';

type Layout = 'split' | 'editor' | 'preview';

type ToolbarAction = {
  key: string;
  icon: LucideIcon;
  apply: (selection: { text: string; selectionStart: number; selectionEnd: number }) => TextEdit;
};

const TOOLBAR_ACTIONS: ToolbarAction[] = [
  {
    key: 'heading',
    icon: Heading2,
    apply: (selection) => prefixLines({ ...selection, prefix: '## ' }),
  },
  {
    key: 'bold',
    icon: Bold,
    apply: (selection) =>
      wrapSelection({ ...selection, before: '**', after: '**', placeholder: 'bold' }),
  },
  {
    key: 'italic',
    icon: Italic,
    apply: (selection) =>
      wrapSelection({ ...selection, before: '_', after: '_', placeholder: 'italic' }),
  },
  {
    key: 'strikethrough',
    icon: Strikethrough,
    apply: (selection) =>
      wrapSelection({ ...selection, before: '~~', after: '~~', placeholder: 'text' }),
  },
  {
    key: 'link',
    icon: Link2,
    apply: (selection) =>
      wrapSelection({ ...selection, before: '[', after: '](https://)', placeholder: 'link' }),
  },
  {
    key: 'code',
    icon: Code,
    apply: (selection) =>
      wrapSelection({ ...selection, before: '`', after: '`', placeholder: 'code' }),
  },
  {
    key: 'quote',
    icon: Quote,
    apply: (selection) => prefixLines({ ...selection, prefix: '> ' }),
  },
  {
    key: 'bullet_list',
    icon: List,
    apply: (selection) => prefixLines({ ...selection, prefix: '- ' }),
  },
  {
    key: 'numbered_list',
    icon: ListOrdered,
    apply: (selection) => prefixLines({ ...selection, prefix: '1. ' }),
  },
];

const LAYOUT_CLASSES: Record<Layout, { editor: string; preview: string; grid: string }> = {
  split: { editor: '', preview: '', grid: 'lg:grid-cols-2' },
  editor: { editor: '', preview: 'hidden', grid: '' },
  preview: { editor: 'hidden', preview: '', grid: '' },
};

const paneClassName =
  'h-[60vh] min-h-80 w-full overflow-auto rounded-lg border border-zinc-300 dark:border-zinc-700';

export const MarkdownEditorTool = () => {
  const t = useTranslations('MarkdownEditor');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [markdown, setMarkdown] = useState(
    () => localStorage.getItem(STORAGE_KEY) ?? t('sample_document'),
  );
  const [layout, setLayout] = useState<Layout>('split');

  const html = renderMarkdown(markdown);
  const stats = getTextStats(markdown);
  const labels: Record<string, string> = {
    heading: t('toolbar_heading'),
    bold: t('toolbar_bold'),
    italic: t('toolbar_italic'),
    strikethrough: t('toolbar_strikethrough'),
    link: t('toolbar_link'),
    code: t('toolbar_code'),
    quote: t('toolbar_quote'),
    bullet_list: t('toolbar_bullet_list'),
    numbered_list: t('toolbar_numbered_list'),
  };

  const updateMarkdown = (value: string) => {
    setMarkdown(value);
    localStorage.setItem(STORAGE_KEY, value);
  };

  const applyAction = (action: ToolbarAction) => {
    const textarea = textareaRef.current;

    if (!textarea) {
      return;
    }

    const edit = action.apply({
      text: markdown,
      selectionStart: textarea.selectionStart,
      selectionEnd: textarea.selectionEnd,
    });

    updateMarkdown(edit.text);
    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(edit.selectionStart, edit.selectionEnd);
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="toolbar"
          aria-label={t('toolbar_label')}
          className="flex flex-wrap gap-1 rounded-lg border border-zinc-300 p-1 dark:border-zinc-700"
        >
          {TOOLBAR_ACTIONS.map((action) => {
            const Icon = action.icon;

            return (
              <button
                key={action.key}
                type="button"
                title={labels[action.key]}
                aria-label={labels[action.key]}
                disabled={layout === 'preview'}
                onClick={() => {
                  applyAction(action);
                }}
                className="rounded-md p-2 text-zinc-600 hover:bg-zinc-100 disabled:opacity-40 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <Icon className="size-4" aria-hidden />
              </button>
            );
          })}
        </div>

        <SegmentedControl
          label={t('layout_label')}
          name="markdown-layout"
          value={layout}
          onChange={setLayout}
          options={[
            { value: 'split', label: t('layout_split') },
            { value: 'editor', label: t('layout_editor') },
            { value: 'preview', label: t('layout_preview') },
          ]}
        />
      </div>

      <div className={`grid gap-4 ${LAYOUT_CLASSES[layout].grid}`}>
        <textarea
          ref={textareaRef}
          aria-label={t('editor_label')}
          spellCheck={false}
          className={`${paneClassName} resize-none bg-white p-4 font-mono text-sm text-zinc-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 focus:outline-none dark:bg-zinc-900 dark:text-zinc-100 ${LAYOUT_CLASSES[layout].editor}`}
          value={markdown}
          onChange={(event) => {
            updateMarkdown(event.target.value);
          }}
        />
        <article
          aria-label={t('preview_label')}
          className={`${paneClassName} prose max-w-none p-4 prose-zinc dark:prose-invert ${LAYOUT_CLASSES[layout].preview}`}
          // The HTML is sanitized with DOMPurify in renderMarkdown.
          // oxlint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-zinc-500">
          {t('stats', { words: stats.words, characters: stats.characters, lines: stats.lines })}
        </p>
        <div className="flex flex-wrap gap-2">
          <CopyButton label={t('copy_markdown')} getText={() => markdown} />
          <CopyButton label={t('copy_html')} getText={() => html} />
          <Button
            onClick={() => {
              downloadFile({
                filename: 'document.md',
                content: markdown,
                type: 'text/markdown;charset=utf-8',
              });
            }}
          >
            <Download className="size-4" aria-hidden />
            {t('download_markdown')}
          </Button>
          <Button
            onClick={() => {
              downloadFile({
                filename: 'document.html',
                content: `<!doctype html>\n<html>\n<head><meta charset="utf-8"><title>document</title></head>\n<body>\n${html}\n</body>\n</html>\n`,
                type: 'text/html;charset=utf-8',
              });
            }}
          >
            <Download className="size-4" aria-hidden />
            {t('download_html')}
          </Button>
          <Button
            onClick={() => {
              updateMarkdown('');
            }}
          >
            {t('clear_button')}
          </Button>
        </div>
      </div>
    </div>
  );
};
