'use client';

import dynamic from 'next/dynamic';
import { ToolSkeleton } from '@/components/ui/ToolSkeleton';

// The editor reads localStorage and sanitizes HTML with the DOM, so it renders in the browser only.
export const MarkdownEditorLoader = dynamic(
  async () => {
    const mod = await import('./MarkdownEditorTool');

    return mod.MarkdownEditorTool;
  },
  { ssr: false, loading: ToolSkeleton },
);
