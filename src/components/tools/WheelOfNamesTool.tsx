'use client';

import { ArrowDownAZ, Shuffle, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';
import { WheelSvg } from '@/components/tools/WheelSvg';
import { Button } from '@/components/ui/Button';
import { fieldClassName, labelClassName } from '@/components/ui/FieldStyles';
import {
  getTargetRotation,
  parseEntries,
  randomIndex,
  shuffleEntries,
  WHEEL_MAX_ENTRIES,
  WHEEL_MIN_ENTRIES,
} from '@/libs/tools/Wheel';

const NAMES_KEY = 'mytoolkits:wheel-names';
const HISTORY_KEY = 'mytoolkits:wheel-history';
const SPIN_DURATION_MS = 5000;
const EXTRA_SPINS = 6;
const MAX_HISTORY = 50;

const readHistory = () => {
  const stored: unknown = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? '[]');

  return Array.isArray(stored) ? stored.filter((item) => typeof item === 'string') : [];
};

export const WheelOfNamesTool = () => {
  const t = useTranslations('WheelOfNames');
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [namesText, setNamesText] = useState(
    () => localStorage.getItem(NAMES_KEY) ?? t('sample_names'),
  );
  const [history, setHistory] = useState(readHistory);
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);

  const entries = parseEntries(namesText).slice(0, WHEEL_MAX_ENTRIES);
  const totalEntries = parseEntries(namesText).length;
  const canSpin =
    !spinning && totalEntries >= WHEEL_MIN_ENTRIES && totalEntries <= WHEEL_MAX_ENTRIES;

  const updateNames = (value: string) => {
    setNamesText(value);
    localStorage.setItem(NAMES_KEY, value);
  };

  const updateHistory = (value: string[]) => {
    setHistory(value);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(value));
  };

  const finishSpin = (name: string) => {
    setSpinning(false);
    setWinner(name);
    updateHistory([name, ...history].slice(0, MAX_HISTORY));
    dialogRef.current?.showModal();
  };

  const spin = () => {
    if (!canSpin) {
      return;
    }

    const winnerIndex = randomIndex(entries.length);
    const target = getTargetRotation({
      currentRotation: rotation,
      count: entries.length,
      winnerIndex,
      spins: EXTRA_SPINS,
      offset: 0.15 + randomIndex(700) / 1000,
    });
    const name = entries[winnerIndex] ?? '';

    setWinner(name);
    setRotation(target);

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finishSpin(name);

      return;
    }

    setSpinning(true);
  };

  const removeWinner = () => {
    const lines = namesText.split(/\r?\n/u);
    const index = lines.findIndex((line) => line.trim() === winner);

    if (index !== -1) {
      lines.splice(index, 1);
      updateNames(lines.join('\n'));
    }

    dialogRef.current?.close();
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="flex flex-col items-center gap-4">
        <button
          type="button"
          onClick={spin}
          disabled={!canSpin}
          className="w-full cursor-pointer rounded-full disabled:cursor-not-allowed"
          aria-label={t('spin_button')}
        >
          {entries.length > 0 ? (
            <WheelSvg
              entries={entries}
              rotation={rotation}
              spinning={spinning}
              durationMs={SPIN_DURATION_MS}
              onSpinEnd={() => {
                if (spinning && winner !== null) {
                  finishSpin(winner);
                }
              }}
            />
          ) : (
            <span className="mx-auto flex aspect-square w-full max-w-lg items-center justify-center rounded-full bg-zinc-100 text-zinc-500 dark:bg-zinc-900">
              {t('empty_wheel')}
            </span>
          )}
        </button>
        <Button variant="primary" onClick={spin} disabled={!canSpin}>
          {spinning ? t('spinning') : t('spin_button')}
        </Button>
      </div>

      <div className="flex flex-col gap-6">
        <div>
          <label htmlFor="wheel-names" className={labelClassName}>
            {t('names_label')}
          </label>
          <textarea
            id="wheel-names"
            className={`${fieldClassName} h-72`}
            value={namesText}
            disabled={spinning}
            onChange={(event) => {
              updateNames(event.target.value);
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
                event.preventDefault();
                spin();
              }
            }}
          />
          <p
            className={`mt-1 text-xs ${canSpin || spinning ? 'text-zinc-500' : 'text-red-600 dark:text-red-400'}`}
          >
            {t('entries_count', {
              count: totalEntries,
              min: WHEEL_MIN_ENTRIES,
              max: WHEEL_MAX_ENTRIES,
            })}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Button
              disabled={spinning}
              onClick={() => {
                updateNames(shuffleEntries(parseEntries(namesText)).join('\n'));
              }}
            >
              <Shuffle className="size-4" aria-hidden />
              {t('shuffle_button')}
            </Button>
            <Button
              disabled={spinning}
              onClick={() => {
                updateNames(
                  parseEntries(namesText)
                    .toSorted((a, b) => a.localeCompare(b))
                    .join('\n'),
                );
              }}
            >
              <ArrowDownAZ className="size-4" aria-hidden />
              {t('sort_button')}
            </Button>
          </div>
          <p className="mt-2 text-xs text-zinc-500">{t('shortcut_hint')}</p>
        </div>

        <section aria-labelledby="wheel-history-title">
          <div className="mb-2 flex items-center justify-between">
            <h2 id="wheel-history-title" className="font-semibold text-zinc-900 dark:text-zinc-50">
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
            <ol className="flex max-h-64 list-inside list-decimal flex-col gap-1 overflow-auto text-sm">
              {history.map((name, index) => (
                // Winners can repeat, so the position is part of the key.
                <li key={`${index}-${name}`}>{name}</li>
              ))}
            </ol>
          )}
        </section>
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby="wheel-winner-title"
        className="m-auto w-[min(90vw,24rem)] rounded-2xl p-6 text-center shadow-xl backdrop:bg-black/50 dark:bg-zinc-900 dark:text-zinc-100"
      >
        <h2 id="wheel-winner-title" className="text-sm font-medium text-zinc-500">
          {t('winner_title')}
        </h2>
        <p className="my-4 text-3xl font-bold break-words text-zinc-900 dark:text-zinc-50">
          {winner}
        </p>
        <form method="dialog" className="flex justify-center gap-2">
          <Button onClick={removeWinner}>{t('remove_winner')}</Button>
          <Button type="submit" variant="primary">
            {t('close_button')}
          </Button>
        </form>
      </dialog>
    </div>
  );
};
