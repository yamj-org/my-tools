'use client';

import type { LucideIcon } from 'lucide-react';
import { useState } from 'react';

export const FileDropZone = (props: {
  icon: LucideIcon;
  title: string;
  hint: string;
  label: string;
  accept: string;
  disabled?: boolean;
  onFiles: (files: FileList | null) => void;
}) => {
  const [dragging, setDragging] = useState(false);

  return (
    <div
      className={`relative flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors has-focus-visible:ring-2 has-focus-visible:ring-blue-500 ${dragging ? 'border-blue-500 bg-blue-50 dark:bg-blue-950' : 'border-zinc-300 hover:border-blue-400 dark:border-zinc-700'}`}
    >
      <props.icon className="size-8 text-blue-600 dark:text-blue-300" aria-hidden />
      <span className="font-medium text-zinc-900 dark:text-zinc-50">{props.title}</span>
      <span className="text-sm text-zinc-500">{props.hint}</span>
      <input
        type="file"
        multiple
        accept={props.accept}
        disabled={props.disabled}
        className="absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-default"
        aria-label={props.label}
        onDragEnter={() => {
          setDragging(!props.disabled);
        }}
        onDragLeave={() => {
          setDragging(false);
        }}
        onDrop={() => {
          setDragging(false);
        }}
        onChange={(event) => {
          props.onFiles(event.target.files);
          event.target.value = '';
        }}
      />
    </div>
  );
};
