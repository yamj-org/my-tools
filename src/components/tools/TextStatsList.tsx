import { useTranslations } from 'next-intl';
import { getTextStats } from '@/libs/tools/TextStats';

export const TextStatsList = (props: { text: string }) => {
  const t = useTranslations('TextStats');
  const stats = getTextStats(props.text);

  const items = [
    { label: t('words'), value: stats.words },
    { label: t('characters'), value: stats.characters },
    { label: t('characters_no_spaces'), value: stats.charactersNoSpaces },
    { label: t('lines'), value: stats.lines },
    { label: t('sentences'), value: stats.sentences },
    { label: t('paragraphs'), value: stats.paragraphs },
    { label: t('reading_time'), value: t('reading_time_value', { minutes: stats.readingMinutes }) },
  ];

  return (
    <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-xs sm:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="flex justify-between gap-2">
          <dt className="text-zinc-500 dark:text-zinc-400">{item.label}</dt>
          <dd className="font-medium text-zinc-900 tabular-nums dark:text-zinc-100">
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
};
