'use client';

import { FileArchive } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import { useState } from 'react';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { getPdfSavings, PDF_LEVELS } from '@/libs/tools/PdfCompress';
import { BatchFileTool } from './BatchFileTool';

export const PdfCompressorTool = () => {
  const t = useTranslations('PdfCompressor');
  const format = useFormatter();
  const [mode, setMode] = useState<'recommended' | 'maximum'>('recommended');
  const [level, setLevel] = useState<keyof typeof PDF_LEVELS>('medium');
  const [removeMetadata, setRemoveMetadata] = useState(false);

  return (
    <BatchFileTool
      accept=".pdf,application/pdf"
      icon={FileArchive}
      title={t('drop_title')}
      hint={t('drop_hint')}
      choose={t('choose_files')}
      errorMessage={t('failed')}
      action={t('compress_button')}
      archive="compressed-pdfs.zip"
      process={async ({ file, report }) => {
        const { compressPdf } = await import('@/libs/tools/PdfCompressBrowser');
        return await compressPdf({ file, mode, preset: PDF_LEVELS[level], removeMetadata, report });
      }}
      summarize={(before, after) => {
        const { optimized, percent } = getPdfSavings(before.size, after.size);
        if (optimized) {
          return (
            <p>{t('savings', { percent: format.number(percent / 100, { style: 'percent' }) })}</p>
          );
        }
        return <p>{after === before ? t('already_optimized') : t('metadata_removed')}</p>;
      }}
    >
      <SegmentedControl
        label={t('mode_label')}
        name="pdf-mode"
        value={mode}
        onChange={setMode}
        options={[
          { value: 'recommended', label: t('recommended') },
          { value: 'maximum', label: t('maximum') },
        ]}
      />
      <SegmentedControl
        label={t('level_label')}
        name="pdf-level"
        value={level}
        onChange={setLevel}
        options={[
          { value: 'low', label: t('low') },
          { value: 'medium', label: t('medium') },
          { value: 'high', label: t('high') },
        ]}
      />
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={removeMetadata}
          className="accent-blue-600 dark:accent-blue-300"
          onChange={(event) => {
            setRemoveMetadata(event.target.checked);
          }}
        />
        {t('remove_metadata')}
      </label>
      <p
        className={`basis-full text-sm ${mode === 'maximum' ? 'text-amber-700 dark:text-amber-300' : 'text-zinc-500'}`}
      >
        {mode === 'maximum' ? t('maximum_warning') : t('recommended_hint')}
      </p>
    </BatchFileTool>
  );
};
