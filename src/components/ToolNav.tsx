'use client';

import { GripVertical, LayoutGrid, RotateCcw } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useToolLabels } from '@/hooks/useToolLabels';
import { useToolOrder } from '@/hooks/useToolOrder';
import { Link, usePathname } from '@/libs/I18nNavigation';
import { moveItem } from '@/libs/tools/ToolOrder';
import type { ToolId } from '@/utils/ToolRegistry';
import { getToolPath, TOOLS } from '@/utils/ToolRegistry';

const itemClassName = [
  'flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors',
  'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-50',
  'aria-[current=page]:bg-white aria-[current=page]:text-zinc-950 aria-[current=page]:shadow-[inset_0_0_0_1px_var(--color-zinc-200)]',
  'dark:aria-[current=page]:bg-zinc-900 dark:aria-[current=page]:text-zinc-50 dark:aria-[current=page]:shadow-[inset_0_0_0_1px_var(--color-zinc-800)]',
  '[&>svg:first-child]:text-zinc-500 aria-[current=page]:[&>svg:first-child]:text-blue-600 dark:aria-[current=page]:[&>svg:first-child]:text-blue-300',
].join(' ');

const KEY_OFFSETS: Record<string, number> = {
  ArrowUp: -1,
  ArrowLeft: -1,
  ArrowDown: 1,
  ArrowRight: 1,
};

type DragState = { id: ToolId; order: ToolId[] };

export const ToolNav = () => {
  const t = useTranslations('ToolNav');
  const labels = useToolLabels();
  const pathname = usePathname();
  const toolOrder = useToolOrder();
  // While dragging, the list follows the pointer; the order is saved on drop.
  const [drag, setDrag] = useState<DragState | null>(null);
  const [announcement, setAnnouncement] = useState('');

  const order = drag?.order ?? toolOrder.order;
  const tools = order.flatMap((id) => TOOLS.filter((tool) => tool.id === id));

  const announce = (id: ToolId, next: readonly ToolId[]) => {
    setAnnouncement(
      t('moved_announcement', {
        name: labels[id].name,
        position: next.indexOf(id) + 1,
        total: next.length,
      }),
    );
  };

  const moveBy = (id: ToolId, offset: number) => {
    const from = toolOrder.order.indexOf(id);
    const to = from + offset;

    if (to < 0 || to >= toolOrder.order.length) {
      return;
    }

    const next = moveItem(toolOrder.order, from, to);
    toolOrder.setOrder(next);
    announce(id, next);
  };

  return (
    <div className="md:sticky md:top-20">
      <ul className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-col md:overflow-visible md:px-0">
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
        {tools.map((tool) => {
          const path = getToolPath(tool.slug);
          const Icon = tool.icon;

          return (
            <li key={tool.id} className={drag?.id === tool.id ? 'opacity-40' : undefined}>
              <Link
                href={path}
                aria-current={pathname === path ? 'page' : undefined}
                aria-describedby="tool-nav-hint"
                className={`group ${itemClassName}`}
                onDragStart={(event) => {
                  event.dataTransfer.effectAllowed = 'move';
                  event.dataTransfer.setData('text/plain', tool.id);
                  setDrag({ id: tool.id, order: toolOrder.order });
                }}
                onDragOver={(event) => {
                  if (!drag) {
                    return;
                  }

                  event.preventDefault();
                  event.dataTransfer.dropEffect = 'move';

                  if (drag.id !== tool.id) {
                    setDrag({
                      id: drag.id,
                      order: moveItem(
                        drag.order,
                        drag.order.indexOf(drag.id),
                        drag.order.indexOf(tool.id),
                      ),
                    });
                  }
                }}
                onDrop={(event) => {
                  event.preventDefault();

                  if (drag) {
                    toolOrder.setOrder(drag.order);
                    announce(drag.id, drag.order);
                  }
                }}
                onDragEnd={() => {
                  // Also reached when the drop lands outside the list, which cancels the move.
                  setDrag(null);
                }}
                onKeyDown={(event) => {
                  const offset = KEY_OFFSETS[event.key];

                  if (event.altKey && offset !== undefined) {
                    event.preventDefault();
                    moveBy(tool.id, offset);
                  }
                }}
              >
                <Icon className="size-4" aria-hidden />
                {labels[tool.id].name}
                <GripVertical
                  className="ml-auto hidden size-4 cursor-grab text-zinc-400 opacity-0 transition-opacity group-hover:opacity-100 md:block"
                  aria-hidden
                />
              </Link>
            </li>
          );
        })}
      </ul>
      {toolOrder.isCustom && (
        <button
          type="button"
          className="mt-2 hidden items-center gap-1.5 px-3 text-xs text-zinc-500 hover:text-zinc-800 md:flex dark:hover:text-zinc-200"
          onClick={() => {
            toolOrder.resetOrder();
            setAnnouncement(t('reset_announcement'));
          }}
        >
          <RotateCcw className="size-3" aria-hidden />
          {t('reset_order_button')}
        </button>
      )}
      <p id="tool-nav-hint" className="sr-only">
        {t('reorder_hint')}
      </p>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
};
