'use client';

import { zipSync } from 'fflate';
import { Download, FileArchive, ImageUp, RefreshCw, Trash2, X } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { labelClassName } from '@/components/ui/FieldStyles';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import type { ImageFormat } from '@/libs/tools/ImageConvert';
import {
  convertImage,
  getOutputName,
  getSavingsPercent,
  makeUniqueNames,
  toSizeUnit,
  UnsupportedFormatError,
} from '@/libs/tools/ImageConvert';
import { downloadFile } from '@/utils/Download';

const MAX_FILES = 50;
const MAX_FILE_BYTES = 25 * 1024 * 1024;
const DEFAULT_QUALITY = 90;

type ConvertedImage = { blob: Blob; url: string; name: string; width: number; height: number };

type ConvertItem = {
  id: string;
  file: File;
  status: 'converting' | 'done' | 'unsupported' | 'failed';
  result?: ConvertedImage;
};

const revokeResult = (item: ConvertItem) => {
  if (item.result) {
    URL.revokeObjectURL(item.result.url);
  }
};

export const ImageConverterTool = () => {
  const t = useTranslations('ImageConverter');
  const format = useFormatter();
  const [outputFormat, setOutputFormat] = useState<ImageFormat>('webp');
  const [quality, setQuality] = useState(DEFAULT_QUALITY);
  const [items, setItems] = useState<ConvertItem[]>([]);
  const [rejected, setRejected] = useState(0);
  const [dragging, setDragging] = useState(false);

  const formatSize = (bytes: number) => {
    const size = toSizeUnit(bytes);

    return format.number(size.value, {
      style: 'unit',
      unit: size.unit,
      unitDisplay: 'short',
      maximumFractionDigits: 1,
    });
  };

  const formatChange = (before: number, after: number) =>
    format.number(-getSavingsPercent(before, after) / 100, {
      style: 'percent',
      signDisplay: 'exceptZero',
    });

  const updateItem = (id: string, patch: Partial<ConvertItem>) => {
    setItems((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const convertAll = async (queue: ConvertItem[]) => {
    // One image at a time keeps memory use flat for large batches.
    for (const item of queue) {
      try {
        // Sequential on purpose: decoding many large images at once can exhaust memory.
        // oxlint-disable-next-line no-await-in-loop
        const converted = await convertImage({
          file: item.file,
          format: outputFormat,
          quality: quality / 100,
        });

        updateItem(item.id, {
          status: 'done',
          result: {
            ...converted,
            url: URL.createObjectURL(converted.blob),
            name: getOutputName(item.file.name, outputFormat),
          },
        });
      } catch (error) {
        // A file that cannot be converted is marked; the rest of the batch continues.
        updateItem(item.id, {
          status: error instanceof UnsupportedFormatError ? 'unsupported' : 'failed',
        });
      }
    }
  };

  const addFiles = (fileList: FileList | null) => {
    const files = [...(fileList ?? [])];
    const accepted = files
      .filter((file) => file.type.startsWith('image/') && file.size <= MAX_FILE_BYTES)
      .slice(0, Math.max(0, MAX_FILES - items.length));
    const queue: ConvertItem[] = accepted.map((file) => ({
      id: crypto.randomUUID(),
      file,
      status: 'converting',
    }));

    setRejected(files.length - accepted.length);
    setItems([...items, ...queue]);
    void convertAll(queue);
  };

  const reconvertAll = () => {
    const queue = items.map((item): ConvertItem => {
      revokeResult(item);

      return { id: item.id, file: item.file, status: 'converting' };
    });

    setItems(queue);
    void convertAll(queue);
  };

  const downloadZip = async () => {
    const done = items.filter((item) => item.result !== undefined);
    const names = makeUniqueNames(done.map((item) => item.result?.name ?? ''));
    const entries: Record<string, Uint8Array> = {};

    const contents = await Promise.all(
      done.map(
        async (item) => new Uint8Array(await (item.result?.blob ?? new Blob()).arrayBuffer()),
      ),
    );

    for (const [index, name] of names.entries()) {
      const content = contents[index];

      if (content) {
        entries[name] = content;
      }
    }

    // Images are already compressed, so the archive only stores them.
    downloadFile({
      filename: 'converted-images.zip',
      content: new Blob([zipSync(entries, { level: 0 })], { type: 'application/zip' }),
    });
  };

  const doneItems = items.filter((item) => item.result !== undefined);
  const totalBefore = doneItems.reduce((sum, item) => sum + item.file.size, 0);
  const totalAfter = doneItems.reduce((sum, item) => sum + (item.result?.blob.size ?? 0), 0);
  const isConverting = items.some((item) => item.status === 'converting');

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end gap-x-8 gap-y-4">
        <SegmentedControl
          label={t('format_label')}
          name="image-format"
          value={outputFormat}
          onChange={setOutputFormat}
          options={[
            { value: 'webp', label: 'WebP' },
            { value: 'png', label: 'PNG' },
            { value: 'jpeg', label: 'JPG' },
          ]}
        />
        <div className="min-w-56">
          <label htmlFor="image-quality" className={labelClassName}>
            {outputFormat === 'png' ? t('quality_lossless') : t('quality_label', { quality })}
          </label>
          <input
            id="image-quality"
            type="range"
            min={1}
            max={100}
            className="w-full accent-blue-600 disabled:opacity-40 dark:accent-blue-300"
            value={quality}
            disabled={outputFormat === 'png'}
            onChange={(event) => {
              setQuality(Number(event.target.value));
            }}
          />
        </div>
        {items.length > 0 && (
          <Button disabled={isConverting} onClick={reconvertAll}>
            <RefreshCw className="size-4" aria-hidden />
            {t('reconvert_button')}
          </Button>
        )}
      </div>

      <div
        className={`relative flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors has-focus-visible:ring-2 has-focus-visible:ring-blue-500 ${dragging ? 'border-blue-500 bg-blue-50 dark:bg-blue-950' : 'border-zinc-300 hover:border-blue-400 dark:border-zinc-700'}`}
      >
        <ImageUp className="size-8 text-blue-600 dark:text-blue-300" aria-hidden />
        <span className="font-medium text-zinc-900 dark:text-zinc-50">{t('drop_title')}</span>
        <span className="text-sm text-zinc-500">
          {t('drop_hint', { maxFiles: MAX_FILES, maxSize: formatSize(MAX_FILE_BYTES) })}
        </span>
        {/* The transparent input covers the zone, so clicks and dropped files reach it natively. */}
        <input
          type="file"
          multiple
          accept="image/png,image/jpeg,image/webp,image/gif,image/bmp,image/avif"
          className="absolute inset-0 cursor-pointer opacity-0"
          aria-label={t('choose_files')}
          onDragEnter={() => {
            setDragging(true);
          }}
          onDragLeave={() => {
            setDragging(false);
          }}
          onDrop={() => {
            setDragging(false);
          }}
          onChange={(event) => {
            addFiles(event.target.files);
            event.target.value = '';
          }}
        />
      </div>

      {rejected > 0 && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {t('rejected_files', { count: rejected })}
        </p>
      )}

      {items.length > 0 && (
        <section aria-labelledby="converted-title" className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 id="converted-title" className="font-semibold text-zinc-900 dark:text-zinc-50">
                {t('results_title', { count: items.length })}
              </h2>
              {doneItems.length > 0 && (
                <p className="text-sm text-zinc-500">
                  {t('total_summary', {
                    before: formatSize(totalBefore),
                    after: formatSize(totalAfter),
                    change: formatChange(totalBefore, totalAfter),
                  })}
                </p>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="primary"
                disabled={isConverting || doneItems.length === 0}
                onClick={() => {
                  void downloadZip();
                }}
              >
                <FileArchive className="size-4" aria-hidden />
                {t('download_zip')}
              </Button>
              <Button
                onClick={() => {
                  for (const item of items) {
                    revokeResult(item);
                  }
                  setItems([]);
                  setRejected(0);
                }}
              >
                <Trash2 className="size-4" aria-hidden />
                {t('clear_button')}
              </Button>
            </div>
          </div>

          <ul className="flex flex-col divide-y divide-zinc-200 rounded-xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {items.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center gap-3 p-3">
                <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-900">
                  {item.result && (
                    // Object URLs of local results cannot go through next/image.
                    // oxlint-disable-next-line next/no-img-element
                    <img src={item.result.url} alt="" className="size-full object-cover" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    {item.result?.name ?? item.file.name}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {item.status === 'converting' && t('status_converting')}
                    {item.status === 'unsupported' && t('status_unsupported')}
                    {item.status === 'failed' && t('status_failed')}
                    {item.result &&
                      t('size_change', {
                        before: formatSize(item.file.size),
                        after: formatSize(item.result.blob.size),
                        change: formatChange(item.file.size, item.result.blob.size),
                        width: item.result.width,
                        height: item.result.height,
                      })}
                  </p>
                </div>
                {item.result && (
                  <Button
                    onClick={() => {
                      if (item.result) {
                        downloadFile({ filename: item.result.name, content: item.result.blob });
                      }
                    }}
                  >
                    <Download className="size-4" aria-hidden />
                    {t('download_button')}
                  </Button>
                )}
                <button
                  type="button"
                  aria-label={t('remove_file', { name: item.file.name })}
                  className="rounded-md p-2 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  onClick={() => {
                    revokeResult(item);
                    setItems(items.filter((other) => other.id !== item.id));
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
