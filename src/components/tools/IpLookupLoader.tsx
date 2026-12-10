'use client';

import dynamic from 'next/dynamic';
import { ToolSkeleton } from '@/components/ui/ToolSkeleton';

// The lookup reads the visitor's addresses from the browser, so it renders on the client only.
export const IpLookupLoader = dynamic(
  async () => {
    const mod = await import('./IpLookupTool');

    return mod.IpLookupTool;
  },
  { ssr: false, loading: ToolSkeleton },
);
