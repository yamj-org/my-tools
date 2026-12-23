import type { LucideIcon } from 'lucide-react';
import {
  Braces,
  Disc3,
  FileArchive,
  FileDiff,
  FilePen,
  Globe,
  ImageDown,
  ImageOff,
  QrCode,
} from 'lucide-react';

type ToolDefinition = {
  /** Key used for translations in the `Tools` namespace. */
  id: string;
  /** URL segment under `/tools/`. */
  slug: string;
  icon: LucideIcon;
};

/** All tools in display order; drives the hub, the navigation and the sitemap. */
export const TOOLS = [
  { id: 'qr_code_generator', slug: 'qr-code-generator', icon: QrCode },
  { id: 'image_converter', slug: 'image-converter', icon: ImageDown },
  { id: 'image_metadata_remover', slug: 'remove-image-metadata', icon: ImageOff },
  { id: 'pdf_compressor', slug: 'compress-pdf', icon: FileArchive },
  { id: 'what_is_my_ip', slug: 'what-is-my-ip', icon: Globe },
  { id: 'wheel_of_names', slug: 'random-wheel', icon: Disc3 },
  { id: 'text_diff', slug: 'text-diff', icon: FileDiff },
  { id: 'js_beautify', slug: 'js-beautify', icon: Braces },
  { id: 'markdown_editor', slug: 'markdown-editor', icon: FilePen },
] as const satisfies readonly ToolDefinition[];

export type ToolId = (typeof TOOLS)[number]['id'];

/**
 * Builds the application path of a tool.
 * @param slug The tool slug.
 * @returns The path, without locale prefix.
 */
export const getToolPath = (slug: string) => `/tools/${slug}`;
