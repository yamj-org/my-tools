'use client';

import type { LucideIcon } from 'lucide-react';
import { Download, FileArchive, Trash2, X } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { toSizeUnit } from '@/libs/tools/ImageConvert';
import { downloadFile } from '@/utils/Download';
import { downloadFilesZip } from '@/utils/DownloadZip';
import { FileDropZone } from './FileDropZone';

type Progress = { current: number; total: number };
type Item<Details> = {
  file: File;
  id: string;
  details: Details | undefined;
  error?: 'inspect' | 'process';
  working?: boolean;
  progress?: Progress;
  output?: Blob;
};

export const BatchFileTool = <Details,>(props: {
  accept: string;
  icon: LucideIcon;
  title: string;
  hint: string;
  choose: string;
  action: string;
  errorMessage?: string;
  archive: string;
  children: React.ReactNode;
  inspect?: (file: File) => Promise<Details>;
  describe?: (details: Details) => React.ReactNode;
  process: (options: {
    file: File;
    details: Details | undefined;
    report: (progress: Progress) => void;
  }) => Promise<Blob> | Blob;
  summarize?: (before: File, after: Blob) => React.ReactNode;
}) => {
  const t = useTranslations('BatchFileTool');
  const format = useFormatter();
  const [items, setItems] = useState<Item<Details>[]>([]);
  const [busy, setBusy] = useState(false);

  const formatSize = (bytes: number) => {
    const size = toSizeUnit(bytes);
    return format.number(size.value, {
      style: 'unit',
      unit: size.unit,
      unitDisplay: 'short',
      maximumFractionDigits: 1,
    });
  };

  const updateItem = (id: string, patch: Partial<Item<Details>>) => {
    setItems((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const addFiles = async (files: FileList | null) => {
    const queue: Item<Details>[] = [...(files ?? [])].map((file) => ({
      file,
      id: crypto.randomUUID(),
      details: undefined,
      working: Boolean(props.inspect),
    }));
    setItems((current) => [...current, ...queue]);
    if (!props.inspect || queue.length === 0) {
      return;
    }

    setBusy(true);
    for (const item of queue) {
      try {
        // Keep only one read in flight while inspecting a batch.
        // oxlint-disable-next-line no-await-in-loop
        const details = await props.inspect(item.file);
        updateItem(item.id, { details, working: false });
      } catch {
        updateItem(item.id, { error: 'inspect', working: false });
      }
    }
    setBusy(false);
  };

  const processFiles = async () => {
    const queue = items.filter((item) => item.error !== 'inspect');
    setItems((current) =>
      current.map((item) => ({ ...item, output: undefined, progress: undefined })),
    );
    setBusy(true);

    for (const item of queue) {
      updateItem(item.id, { working: true, error: undefined });
      try {
        // Process sequentially to limit canvas memory.
        // oxlint-disable-next-line no-await-in-loop
        const output = await props.process({
          file: item.file,
          details: item.details,
          report: (progress) => {
            updateItem(item.id, { progress });
          },
        });
        updateItem(item.id, { output, working: false, progress: undefined });
      } catch {
        updateItem(item.id, { error: 'process', working: false, progress: undefined });
      }
    }
    setBusy(false);
  };

  const outputs = items.flatMap((item) =>
    item.output ? [{ name: item.file.name, blob: item.output }] : [],
  );

  return (
    <div className="flex flex-col gap-6">
      <fieldset disabled={busy} className="flex flex-wrap items-end gap-x-8 gap-y-4">
        {props.children}
      </fieldset>
      <FileDropZone
        icon={props.icon}
        title={props.title}
        hint={props.hint}
        label={props.choose}
        accept={props.accept}
        disabled={busy}
        onFiles={(files) => {
          void addFiles(files);
        }}
      />
      {items.length > 0 && (
        <section aria-label={t('file_list')} className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            <Button
              variant="primary"
              disabled={busy || items.every((item) => item.error === 'inspect')}
              onClick={() => {
                void processFiles();
              }}
            >
              {props.action}
            </Button>
            <Button
              disabled={busy || outputs.length === 0}
              onClick={() => {
                void downloadFilesZip({ filename: props.archive, files: outputs });
              }}
            >
              <FileArchive className="size-4" aria-hidden />
              {t('download_zip')}
            </Button>
            <Button
              disabled={busy}
              onClick={() => {
                setItems([]);
              }}
            >
              <Trash2 className="size-4" aria-hidden />
              {t('clear_button')}
            </Button>
          </div>
          <ul className="flex flex-col divide-y divide-zinc-200 rounded-xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {items.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center gap-3 p-3">
                <div className="min-w-0 flex-1 text-xs text-zinc-500">
                  <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    {item.file.name}
                  </p>
                  {item.details !== undefined && props.describe?.(item.details)}
                  <output className="block">
                    {item.working &&
                      (item.progress ? t('page_progress', item.progress) : t('working'))}
                    {item.error && (
                      <span className="text-red-600 dark:text-red-400">
                        {props.errorMessage ?? t('failed')}
                      </span>
                    )}
                    {item.output &&
                      t('size_change', {
                        before: formatSize(item.file.size),
                        after: formatSize(item.output.size),
                      })}
                    {!item.working && !item.error && !item.output && formatSize(item.file.size)}
                  </output>
                  {item.output && props.summarize?.(item.file, item.output)}
                </div>
                {item.output && (
                  <Button
                    onClick={() => {
                      if (item.output) {
                        downloadFile({ filename: item.file.name, content: item.output });
                      }
                    }}
                  >
                    <Download className="size-4" aria-hidden />
                    {t('download_button')}
                  </Button>
                )}
                <button
                  type="button"
                  disabled={busy}
                  aria-label={t('remove_file', { name: item.file.name })}
                  className="rounded-md p-2 text-zinc-500 hover:bg-zinc-100 disabled:opacity-40 dark:hover:bg-zinc-800"
                  onClick={() => {
                    setItems((current) => current.filter((entry) => entry.id !== item.id));
                  }}
                >
                  <X className="size-4" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="text-xs text-zinc-500">{t('privacy_note')}</p>
    </div>
  );
};
