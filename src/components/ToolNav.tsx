'use client';

import { LayoutGrid } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useToolLabels } from '@/hooks/useToolLabels';
import { Link, usePathname } from '@/libs/I18nNavigation';
import { getToolPath, TOOLS } from '@/utils/ToolRegistry';

const itemClassName = [
  'flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors',
  'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-900',
  'aria-[current=page]:bg-blue-50 aria-[current=page]:text-blue-700',
  'dark:aria-[current=page]:bg-blue-950 dark:aria-[current=page]:text-blue-300',
].join(' ');

export const ToolNav = () => {
  const t = useTranslations('ToolNav');
  const labels = useToolLabels();
  const pathname = usePathname();

  return (
    <ul className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-1 md:sticky md:top-20 md:mx-0 md:flex-col md:overflow-visible md:px-0">
      <li>
        <Link
          href="/"
          aria-current={pathname === '/' ? 'page' : undefined}
          className={itemClassName}
        >
          <LayoutGrid className="size-4" aria-hidden />
          {t('all_tools_link')}
        </Link>
      </li>
      {TOOLS.map((tool) => {
        const path = getToolPath(tool.slug);
        const Icon = tool.icon;

        return (
          <li key={tool.id}>
            <Link
              href={path}
              aria-current={pathname === path ? 'page' : undefined}
              className={itemClassName}
            >
              <Icon className="size-4" aria-hidden />
              {labels[tool.id].name}
            </Link>
          </li>
        );
      })}
    </ul>
  );
};
