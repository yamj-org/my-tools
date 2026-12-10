'use client';

import dynamic from 'next/dynamic';
import { ToolSkeleton } from '@/components/ui/ToolSkeleton';

// The generator restores its history from localStorage, so it renders in the browser only.
export const QrCodeLoader = dynamic(
  async () => {
    const mod = await import('./QrCodeTool');

    return mod.QrCodeTool;
  },
  { ssr: false, loading: ToolSkeleton },
);
