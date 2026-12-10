'use client';

import dynamic from 'next/dynamic';
import { ToolSkeleton } from '@/components/ui/ToolSkeleton';

// The wheel restores names and winners from localStorage, so it renders in the browser only.
export const WheelOfNamesLoader = dynamic(
  async () => {
    const mod = await import('./WheelOfNamesTool');

    return mod.WheelOfNamesTool;
  },
  { ssr: false, loading: ToolSkeleton },
);
