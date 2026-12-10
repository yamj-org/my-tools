import { useSyncExternalStore } from 'react';
import { parseOrder } from '@/libs/tools/ToolOrder';
import type { ToolId } from '@/utils/ToolRegistry';
import { TOOLS } from '@/utils/ToolRegistry';

const STORAGE_KEY = 'mytoolkits:tool-order';
const DEFAULT_ORDER = TOOLS.map((tool) => tool.id);
const listeners = new Set<() => void>();

const notify = () => {
  for (const listener of listeners) {
    listener();
  }
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  // Other tabs report their changes through the storage event.
  window.addEventListener('storage', listener);

  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
};

/**
 * Reads and saves the order of the tools in the navigation. The server and the
 * first client render use the default order, so hydration matches.
 * @returns The current order, whether it differs from the default, and setters.
 */
export const useToolOrder = () => {
  const raw = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(STORAGE_KEY),
    () => null,
  );
  const order = parseOrder(raw, DEFAULT_ORDER);

  return {
    order,
    isCustom: order.join(',') !== DEFAULT_ORDER.join(','),
    setOrder: (next: readonly ToolId[]) => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      notify();
    },
    resetOrder: () => {
      localStorage.removeItem(STORAGE_KEY);
      notify();
    },
  };
};
