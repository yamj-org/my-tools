'use client';

import { Eraser, Sparkles } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { CopyButton } from '@/components/ui/CopyButton';
import { fieldClassName, labelClassName } from '@/components/ui/FieldStyles';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import type { BeautifyOptions, BraceStyle, CodeLanguage } from '@/libs/tools/CodeBeautify';
import { beautifyCode } from '@/libs/tools/CodeBeautify';

const INDENT_SIZES = [2, 4, 8];
const WRAP_LENGTHS = [0, 80, 120];
const BRACE_STYLES: BraceStyle[] = ['collapse', 'expand', 'end-expand', 'preserve-inline'];

const selectClassName = `${fieldClassName} w-auto`;
const editorClassName = `${fieldClassName} h-[50vh] min-h-72 resize-y font-mono text-xs leading-5`;

export const CodeBeautifyTool = () => {
  const t = useTranslations('CodeBeautify');
  const [language, setLanguage] = useState<CodeLanguage>('javascript');
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [settings, setSettings] = useState<BeautifyOptions>({
    indentSize: 2,
    indentWithTabs: false,
    braceStyle: 'collapse',
    wrapLineLength: 0,
    preserveNewlines: true,
  });

  const updateSettings = (patch: Partial<BeautifyOptions>) => {
    setSettings({ ...settings, ...patch });
  };

  const beautify = () => {
    setOutput(beautifyCode({ code: input, language, settings }));
  };

  const braceLabels: Record<BraceStyle, string> = {
    collapse: t('brace_collapse'),
    expand: t('brace_expand'),
    'end-expand': t('brace_end_expand'),
    'preserve-inline': t('brace_preserve_inline'),
  };

  return (
    <div className="flex flex-col gap-4">
      <SegmentedControl
        label={t('language_label')}
        name="beautify-language"
        value={language}
        onChange={setLanguage}
        options={[
          { value: 'javascript', label: t('language_javascript') },
          { value: 'css', label: t('language_css') },
          { value: 'html', label: t('language_html') },
        ]}
      />

      <div className="flex flex-wrap items-end gap-4">
        <div>
          <label htmlFor="beautify-indent" className={labelClassName}>
            {t('indent_size_label')}
          </label>
          <select
            id="beautify-indent"
            className={selectClassName}
            value={settings.indentSize}
            disabled={settings.indentWithTabs}
            onChange={(event) => {
              updateSettings({ indentSize: Number(event.target.value) });
            }}
          >
            {INDENT_SIZES.map((size) => (
              <option key={size} value={size}>
                {t('indent_spaces', { count: size })}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="beautify-brace" className={labelClassName}>
            {t('brace_style_label')}
          </label>
          <select
            id="beautify-brace"
            className={selectClassName}
            value={settings.braceStyle}
            disabled={language !== 'javascript'}
            onChange={(event) => {
              const braceStyle = BRACE_STYLES.find((style) => style === event.target.value);

              if (braceStyle) {
                updateSettings({ braceStyle });
              }
            }}
          >
            {BRACE_STYLES.map((style) => (
              <option key={style} value={style}>
                {braceLabels[style]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="beautify-wrap" className={labelClassName}>
            {t('wrap_label')}
          </label>
          <select
            id="beautify-wrap"
            className={selectClassName}
            value={settings.wrapLineLength}
            onChange={(event) => {
              updateSettings({ wrapLineLength: Number(event.target.value) });
            }}
          >
            {WRAP_LENGTHS.map((length) => (
              <option key={length} value={length}>
                {length === 0 ? t('wrap_none') : t('wrap_chars', { count: length })}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-2 pb-1">
          <Checkbox
            label={t('indent_with_tabs')}
            checked={settings.indentWithTabs}
            onChange={(indentWithTabs) => {
              updateSettings({ indentWithTabs });
            }}
          />
          <Checkbox
            label={t('preserve_newlines')}
            checked={settings.preserveNewlines}
            onChange={(preserveNewlines) => {
              updateSettings({ preserveNewlines });
            }}
          />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <label htmlFor="beautify-input" className={labelClassName}>
            {t('input_label')}
          </label>
          <textarea
            id="beautify-input"
            spellCheck={false}
            className={editorClassName}
            value={input}
            placeholder={t('input_placeholder')}
            onChange={(event) => {
              setInput(event.target.value);
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
                event.preventDefault();
                beautify();
              }
            }}
          />
        </div>
        <div>
          <label htmlFor="beautify-output" className={labelClassName}>
            {t('output_label')}
          </label>
          <textarea
            id="beautify-output"
            readOnly
            spellCheck={false}
            className={`${editorClassName} bg-zinc-50 dark:bg-zinc-950`}
            value={output}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="primary" disabled={input.trim() === ''} onClick={beautify}>
          <Sparkles className="size-4" aria-hidden />
          {t('beautify_button')}
        </Button>
        <CopyButton disabled={output === ''} getText={() => output} />
        <Button
          onClick={() => {
            setInput('');
            setOutput('');
          }}
        >
          <Eraser className="size-4" aria-hidden />
          {t('clear_button')}
        </Button>
        <span className="text-xs text-zinc-500">{t('shortcut_hint')}</span>
      </div>
    </div>
  );
};
