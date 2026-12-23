import { zipSync } from 'fflate';
import { makeUniqueNames } from '@/libs/tools/ImageConvert';
import { downloadFile } from './Download';

/**
 * Downloads a ZIP of already compressed files with unique entry names.
 * @param options The archive name and its files.
 */
export const downloadFilesZip = async (options: {
  filename: string;
  files: { name: string; blob: Blob }[];
}) => {
  const names = makeUniqueNames(options.files.map((file) => file.name));
  const contents = await Promise.all(
    options.files.map(async (file) => new Uint8Array(await file.blob.arrayBuffer())),
  );
  const entries = Object.fromEntries(
    names.flatMap((name, index) => {
      const content = contents[index];
      return content ? [[name, content] as const] : [];
    }),
  );

  downloadFile({
    filename: options.filename,
    content: new Blob([zipSync(entries, { level: 0 })], { type: 'application/zip' }),
  });
};
