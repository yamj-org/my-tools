'use client';

import { ArrowLeftRight, Eraser } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useDeferredValue, useState } from 'react';
import { TextStatsList } from '@/components/tools/TextStatsList';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { fieldClassName, labelClassName } from '@/components/ui/FieldStyles';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import type { DiffMode, DiffSegment } from '@/libs/tools/TextDiff';
import { computeDiff } from '@/libs/tools/TextDiff';

const SEGMENT_CLASSES: Record<DiffSegment['kind'], string> = {
  added: 'rounded-sm bg-green-200/70 text-green-950 dark:bg-green-900/60 dark:text-green-100',
  removed:
    'rounded-sm bg-red-200/70 text-red-950 line-through decoration-red-500/60 dark:bg-red-900/60 dark:text-red-100',
  unchanged: '',
};

const outputClassName =
  'min-h-24 rounded-lg border border-zinc-200 bg-zinc-50 p-3 font-mono text-sm break-words whitespace-pre-wrap dark:border-zinc-800 dark:bg-zinc-900';

const DiffOutput = (props: { segments: DiffSegment[]; hide?: DiffSegment['kind'] }) => (
  <div className={outputClassName}>
    {props.segments
      .filter((segment) => segment.kind !== props.hide)
      .map((segment, index) => (
        // Segments have no stable identity; the list is rebuilt on every change.
        <span key={index} className={SEGMENT_CLASSES[segment.kind]}>
          {segment.value}
        </span>
      ))}
  </div>
);

export const TextDiffTool = () => {
  const t = useTranslations('TextDiff');
  const [oldText, setOldText] = useState('');
  const [newText, setNewText] = useState('');
  const [mode, setMode] = useState<DiffMode>('words');
  const [view, setView] = useState<'inline' | 'split'>('inline');
  const [ignoreCase, setIgnoreCase] = useState(false);
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(false);

  const deferredOld = useDeferredValue(oldText);
  const deferredNew = useDeferredValue(newText);
  const hasInput = deferredOld !== '' || deferredNew !== '';
  const result = computeDiff({
    oldText: deferredOld,
    newText: deferredNew,
    mode,
    ignoreCase,
    ignoreWhitespace,
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="diff-old" className={labelClassName}>
            {t('old_text_label')}
          </label>
          <textarea
            id="diff-old"
            className={`${fieldClassName} h-56 font-mono`}
            value={oldText}
            placeholder={t('old_text_placeholder')}
            onChange={(event) => {
              setOldText(event.target.value);
            }}
          />
          <TextStatsList text={oldText} />
        </div>
        <div>
          <label htmlFor="diff-new" className={labelClassName}>
            {t('new_text_label')}
          </label>
          <textarea
            id="diff-new"
            className={`${fieldClassName} h-56 font-mono`}
            value={newText}
            placeholder={t('new_text_placeholder')}
            onChange={(event) => {
              setNewText(event.target.value);
            }}
          />
          <TextStatsList text={newText} />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <SegmentedControl
          label={t('mode_label')}
          name="diff-mode"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'chars', label: t('mode_chars') },
            { value: 'words', label: t('mode_words') },
            { value: 'lines', label: t('mode_lines') },
          ]}
        />
        <SegmentedControl
          label={t('view_label')}
          name="diff-view"
          value={view}
          onChange={setView}
          options={[
            { value: 'inline', label: t('view_inline') },
            { value: 'split', label: t('view_split') },
          ]}
        />
        <Checkbox label={t('ignore_case')} checked={ignoreCase} onChange={setIgnoreCase} />
        <Checkbox
          label={t('ignore_whitespace')}
          checked={ignoreWhitespace}
          disabled={mode !== 'lines'}
          onChange={setIgnoreWhitespace}
        />
        <div className="flex gap-2">
          <Button
            onClick={() => {
              setOldText(newText);
              setNewText(oldText);
            }}
          >
            <ArrowLeftRight className="size-4" aria-hidden />
            {t('swap_button')}
          </Button>
          <Button
            onClick={() => {
              setOldText('');
              setNewText('');
            }}
          >
            <Eraser className="size-4" aria-hidden />
            {t('clear_button')}
          </Button>
        </div>
      </div>

      <section aria-labelledby="diff-result-title">
        <div className="mb-2 flex flex-wrap items-center gap-3">
          <h2 id="diff-result-title" className="font-semibold text-zinc-900 dark:text-zinc-50">
            {t('result_title')}
          </h2>
          {hasInput && (
            <p className="flex gap-2 text-sm">
              <span className="rounded bg-green-100 px-2 text-green-800 dark:bg-green-950 dark:text-green-200">
                {t('added_count', { count: result.added })}
              </span>
              <span className="rounded bg-red-100 px-2 text-red-800 dark:bg-red-950 dark:text-red-200">
                {t('removed_count', { count: result.removed })}
              </span>
            </p>
          )}
        </div>

        {!hasInput && <p className="text-sm text-zinc-500">{t('empty_hint')}</p>}
        {hasInput && result.added + result.removed === 0 && (
          <p className="mb-2 text-sm text-zinc-500">{t('identical')}</p>
        )}
        {hasInput && view === 'inline' && <DiffOutput segments={result.segments} />}
        {hasInput && view === 'split' && (
          <div className="grid gap-4 md:grid-cols-2">
            <DiffOutput segments={result.segments} hide="added" />
            <DiffOutput segments={result.segments} hide="removed" />
          </div>
        )}
      </section>
    </div>
  );
};
