/**
 * Saves content as a file through a temporary download link.
 * @param options The file name and the content, as a Blob or text with its MIME type.
 */
export const downloadFile = (options: {
  filename: string;
  content: Blob | string;
  type?: string;
}) => {
  const blob =
    typeof options.content === 'string'
      ? new Blob([options.content], { type: options.type ?? 'text/plain;charset=utf-8' })
      : options.content;
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = options.filename;
  link.click();
  URL.revokeObjectURL(url);
};
