'use client';

import { Copy, Download, History, ImagePlus, RotateCcw, Trash2, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { QrFieldInputs } from '@/components/tools/QrFieldInputs';
import { Button } from '@/components/ui/Button';
import { fieldClassName, labelClassName } from '@/components/ui/FieldStyles';
import type { QrFields, QrType } from '@/libs/tools/QrPayload';
import { buildQrPayload, QR_TYPES } from '@/libs/tools/QrPayload';
import { readFileAsDataUrl, rasterizeSvg } from '@/libs/tools/QrRaster';
import type { QrErrorLevel } from '@/libs/tools/QrSvg';
import { buildQrSvg, createQrMatrix } from '@/libs/tools/QrSvg';
import { downloadFile } from '@/utils/Download';

const HISTORY_KEY = 'mytoolkits:qr-history';
const MAX_HISTORY = 12;
const MAX_LOGO_BYTES = 1024 * 1024;
const SIZES = [200, 300, 500, 1000];
const ERROR_LEVELS: QrErrorLevel[] = ['L', 'M', 'Q', 'H'];

const DEFAULTS: {
  dark: string;
  light: string;
  size: number;
  margin: number;
  errorLevel: QrErrorLevel;
} = {
  dark: '#000000',
  light: '#ffffff',
  size: 500,
  margin: 4,
  errorLevel: 'M',
};

type HistoryEntry = { id: string; type: QrType; fields: QrFields; payload: string };

const isQrType = (value: unknown): value is QrType => QR_TYPES.some((type) => type === value);

const readHistory = (): HistoryEntry[] => {
  const stored: unknown = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? '[]');

  if (!Array.isArray(stored)) {
    return [];
  }

  return stored.filter(
    (entry): entry is HistoryEntry =>
      typeof entry === 'object' &&
      entry !== null &&
      'id' in entry &&
      typeof entry.id === 'string' &&
      'fields' in entry &&
      typeof entry.fields === 'object' &&
      entry.fields !== null &&
      'type' in entry &&
      isQrType(entry.type) &&
      'payload' in entry &&
      typeof entry.payload === 'string',
  );
};

/**
 * Renders the QR code as SVG.
 * @param options The payload, the error correction level and the SVG style options.
 * @returns The SVG markup, or null when the payload does not fit in a QR code.
 */
const tryBuildSvg = (
  options: Omit<Parameters<typeof buildQrSvg>[0], 'matrix'> & {
    payload: string;
    errorLevel: QrErrorLevel;
  },
) => {
  try {
    const matrix = createQrMatrix(options.payload, options.errorLevel);

    return buildQrSvg({ ...options, matrix });
  } catch {
    // The payload is longer than a QR code can hold at this error correction level.
    return null;
  }
};

export const QrCodeTool = () => {
  const t = useTranslations('QrCode');
  const [type, setType] = useState<QrType>('url');
  const [fieldsByType, setFieldsByType] = useState<Partial<Record<QrType, QrFields>>>({
    url: { url: 'https://example.com' },
  });
  const [dark, setDark] = useState(DEFAULTS.dark);
  const [light, setLight] = useState(DEFAULTS.light);
  const [size, setSize] = useState(DEFAULTS.size);
  const [margin, setMargin] = useState(DEFAULTS.margin);
  const [errorLevel, setErrorLevel] = useState<QrErrorLevel>(DEFAULTS.errorLevel);
  const [logo, setLogo] = useState<string | null>(null);
  const [logoError, setLogoError] = useState(false);
  const [history, setHistory] = useState(readHistory);
  const [copied, setCopied] = useState(false);

  const fields = fieldsByType[type] ?? {};
  const payload = buildQrPayload(type, fields);
  // A logo hides part of the code, so it needs the highest error correction.
  const effectiveLevel = logo ? 'H' : errorLevel;
  const svg =
    payload === ''
      ? null
      : tryBuildSvg({
          payload,
          errorLevel: effectiveLevel,
          size,
          margin,
          dark,
          light,
          logo: logo ?? undefined,
        });

  const typeLabels: Record<QrType, string> = {
    url: t('type_url'),
    text: t('type_text'),
    email: t('type_email'),
    phone: t('type_phone'),
    sms: t('type_sms'),
    wifi: t('type_wifi'),
    vcard: t('type_vcard'),
    location: t('type_location'),
    event: t('type_event'),
  };

  const updateHistory = (entries: HistoryEntry[]) => {
    setHistory(entries);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(entries));
  };

  const downloadRaster = async (mime: 'image/png' | 'image/jpeg') => {
    if (svg) {
      downloadFile({
        filename: mime === 'image/png' ? 'qr-code.png' : 'qr-code.jpg',
        content: await rasterizeSvg({ svg, size, type: mime }),
      });
    }
  };

  const copyImage = async () => {
    if (svg) {
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': rasterizeSvg({ svg, size, type: 'image/png' }) }),
      ]);
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
      }, 1500);
    }
  };

  const uploadLogo = async (file: File) => {
    setLogo(await readFileAsDataUrl(file));
  };

  const resetStyle = () => {
    setDark(DEFAULTS.dark);
    setLight(DEFAULTS.light);
    setSize(DEFAULTS.size);
    setMargin(DEFAULTS.margin);
    setErrorLevel(DEFAULTS.errorLevel);
    setLogo(null);
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="flex flex-col gap-6">
        <fieldset>
          <legend className={labelClassName}>{t('type_label')}</legend>
          <div className="flex flex-wrap gap-2">
            {QR_TYPES.map((option) => (
              <label
                key={option}
                className="cursor-pointer rounded-full border border-zinc-300 px-3 py-1 text-sm text-zinc-700 transition-colors has-checked:border-blue-600 has-checked:bg-blue-600 has-checked:text-white has-focus-visible:ring-2 has-focus-visible:ring-blue-500 dark:border-zinc-700 dark:text-zinc-300 dark:has-checked:border-blue-300 dark:has-checked:bg-blue-300 dark:has-checked:text-zinc-950"
              >
                <input
                  type="radio"
                  name="qr-type"
                  className="sr-only"
                  checked={type === option}
                  onChange={() => {
                    setType(option);
                  }}
                />
                {typeLabels[option]}
              </label>
            ))}
          </div>
        </fieldset>

        <QrFieldInputs
          type={type}
          fields={fields}
          onChange={(name, value) => {
            setFieldsByType({ ...fieldsByType, [type]: { ...fields, [name]: value } });
          }}
        />

        <fieldset className="grid gap-4 rounded-xl border border-zinc-200 p-4 sm:grid-cols-2 lg:grid-cols-3 dark:border-zinc-800">
          <legend className="px-1 text-sm font-semibold text-zinc-900 dark:text-zinc-50">
            {t('style_title')}
          </legend>
          <div>
            <label htmlFor="qr-dark" className={labelClassName}>
              {t('foreground_label')}
            </label>
            <input
              id="qr-dark"
              type="color"
              className="h-10 w-full cursor-pointer rounded-lg border border-zinc-300 dark:border-zinc-700"
              value={dark}
              onChange={(event) => {
                setDark(event.target.value);
              }}
            />
          </div>
          <div>
            <label htmlFor="qr-light" className={labelClassName}>
              {t('background_label')}
            </label>
            <input
              id="qr-light"
              type="color"
              className="h-10 w-full cursor-pointer rounded-lg border border-zinc-300 dark:border-zinc-700"
              value={light}
              onChange={(event) => {
                setLight(event.target.value);
              }}
            />
          </div>
          <div>
            <label htmlFor="qr-size" className={labelClassName}>
              {t('size_label')}
            </label>
            <select
              id="qr-size"
              className={fieldClassName}
              value={size}
              onChange={(event) => {
                setSize(Number(event.target.value));
              }}
            >
              {SIZES.map((option) => (
                <option key={option} value={option}>
                  {t('size_option', { size: option })}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="qr-margin" className={labelClassName}>
              {t('margin_label', { margin })}
            </label>
            <input
              id="qr-margin"
              type="range"
              min={0}
              max={10}
              className="w-full accent-blue-600 dark:accent-blue-300"
              value={margin}
              onChange={(event) => {
                setMargin(Number(event.target.value));
              }}
            />
          </div>
          <div>
            <label htmlFor="qr-level" className={labelClassName}>
              {t('error_level_label')}
            </label>
            <select
              id="qr-level"
              className={fieldClassName}
              value={effectiveLevel}
              disabled={logo !== null}
              onChange={(event) => {
                const level = ERROR_LEVELS.find((option) => option === event.target.value);

                if (level) {
                  setErrorLevel(level);
                }
              }}
            >
              <option value="L">{t('error_level_l')}</option>
              <option value="M">{t('error_level_m')}</option>
              <option value="Q">{t('error_level_q')}</option>
              <option value="H">{t('error_level_h')}</option>
            </select>
          </div>
          <div>
            <span className={labelClassName}>{t('logo_label')}</span>
            {logo ? (
              <Button
                onClick={() => {
                  setLogo(null);
                }}
              >
                <X className="size-4" aria-hidden />
                {t('remove_logo')}
              </Button>
            ) : (
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 has-focus-visible:ring-2 has-focus-visible:ring-blue-500 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800">
                <ImagePlus className="size-4" aria-hidden />
                {t('upload_logo')}
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    event.target.value = '';
                    setLogoError(false);

                    if (!file) {
                      return;
                    }

                    if (file.size > MAX_LOGO_BYTES) {
                      setLogoError(true);

                      return;
                    }

                    void uploadLogo(file);
                  }}
                />
              </label>
            )}
            {logoError && (
              <p role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">
                {t('logo_too_large')}
              </p>
            )}
            {logo && <p className="mt-1 text-xs text-zinc-500">{t('logo_hint')}</p>}
          </div>
          <div className="flex items-end">
            <Button onClick={resetStyle}>
              <RotateCcw className="size-4" aria-hidden />
              {t('reset_style')}
            </Button>
          </div>
        </fieldset>
      </div>

      <div className="flex flex-col gap-4 lg:sticky lg:top-20 lg:self-start">
        <div className="flex aspect-square items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900">
          {svg ? (
            // A data URL image keeps the preview identical to the downloaded SVG.
            // oxlint-disable-next-line next/no-img-element
            <img
              src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`}
              alt={t('preview_alt')}
              className="size-full object-contain"
            />
          ) : (
            <p className="text-center text-sm text-zinc-500">
              {payload === '' ? t('empty_hint') : t('too_long')}
            </p>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2">
          <Button
            disabled={!svg}
            onClick={() => {
              void downloadRaster('image/png');
            }}
          >
            <Download className="size-4" aria-hidden />
            PNG
          </Button>
          <Button
            disabled={!svg}
            onClick={() => {
              void downloadRaster('image/jpeg');
            }}
          >
            <Download className="size-4" aria-hidden />
            JPG
          </Button>
          <Button
            disabled={!svg}
            onClick={() => {
              if (svg) {
                downloadFile({ filename: 'qr-code.svg', content: svg, type: 'image/svg+xml' });
              }
            }}
          >
            <Download className="size-4" aria-hidden />
            SVG
          </Button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Button
            disabled={!svg}
            onClick={() => {
              void copyImage();
            }}
          >
            <Copy className="size-4" aria-hidden />
            {copied ? t('copied') : t('copy_image')}
          </Button>
          <Button
            disabled={!svg}
            onClick={() => {
              updateHistory(
                [
                  { id: crypto.randomUUID(), type, fields, payload },
                  ...history.filter((entry) => entry.payload !== payload),
                ].slice(0, MAX_HISTORY),
              );
            }}
          >
            <History className="size-4" aria-hidden />
            {t('save_history')}
          </Button>
        </div>

        <section aria-labelledby="qr-history-title">
          <div className="mb-2 flex items-center justify-between">
            <h2 id="qr-history-title" className="font-semibold text-zinc-900 dark:text-zinc-50">
              {t('history_title')}
            </h2>
            {history.length > 0 && (
              <Button
                onClick={() => {
                  updateHistory([]);
                }}
              >
                <Trash2 className="size-4" aria-hidden />
                {t('clear_history')}
              </Button>
            )}
          </div>
          {history.length === 0 ? (
            <p className="text-sm text-zinc-500">{t('history_empty')}</p>
          ) : (
            <ul className="flex flex-col gap-1">
              {history.map((entry) => (
                <li key={entry.id}>
                  <button
                    type="button"
                    className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-900"
                    onClick={() => {
                      setType(entry.type);
                      setFieldsByType({ ...fieldsByType, [entry.type]: entry.fields });
                    }}
                  >
                    <span className="shrink-0 rounded bg-zinc-100 px-1.5 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                      {typeLabels[entry.type]}
                    </span>
                    <span className="truncate">{entry.payload.split('\n')[0]}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
};
