import { PDFDocument, PDFName, PDFNumber, PDFObjectCopier, PDFRawStream } from 'pdf-lib';
import { fitPdfImage, getPdfJpegImages, getPdfSavings, loadPdf, savePdf } from './PdfCompress';
import type { PDF_LEVELS } from './PdfCompress';

type Preset = (typeof PDF_LEVELS)[keyof typeof PDF_LEVELS];

const encodeJpeg = async (canvas: HTMLCanvasElement, quality: number) => {
  // Canvas exposes JPEG encoding through a callback.
  // oxlint-disable-next-line promise/avoid-new
  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, 'image/jpeg', quality);
  });
  if (blob?.type !== 'image/jpeg') {
    throw new Error('JPEG encoding is unavailable');
  }
  return new Uint8Array(await blob.arrayBuffer());
};

const recompressJpeg = async (options: {
  bytes: Uint8Array;
  width: number;
  height: number;
  preset: Preset;
}) => {
  const { bytes, width, height, preset } = options;
  const bitmap = await createImageBitmap(
    new Blob([new Uint8Array(bytes)], { type: 'image/jpeg' }),
    {
      // The PDF image dictionary defines how to interpret the JPEG samples.
      colorSpaceConversion: 'none',
      imageOrientation: 'none',
    },
  );
  try {
    if (bitmap.width !== width || bitmap.height !== height) {
      return null;
    }

    const size = fitPdfImage({ width, height, maxEdge: preset.maxEdge });
    const canvas = document.createElement('canvas');
    canvas.width = size.width;
    canvas.height = size.height;
    const context = canvas.getContext('2d', { alpha: false });
    if (!context) {
      return null;
    }

    context.drawImage(bitmap, 0, 0, size.width, size.height);
    const data = await encodeJpeg(canvas, preset.quality);
    return data.length < bytes.length ? { ...size, data } : null;
  } finally {
    bitmap.close();
  }
};

const compressJpegImages = async (pdf: PDFDocument, preset: Preset) => {
  for (const image of getPdfJpegImages(pdf)) {
    try {
      // Sequential decoding limits peak canvas memory.
      // oxlint-disable-next-line no-await-in-loop
      const result = await recompressJpeg({
        bytes: image.stream.getContents(),
        width: image.width,
        height: image.height,
        preset,
      });
      if (result) {
        const dict = image.stream.dict.clone();
        dict.set(PDFName.of('Width'), PDFNumber.of(result.width));
        dict.set(PDFName.of('Height'), PDFNumber.of(result.height));
        if (image.grayscale) {
          dict.set(PDFName.of('ColorSpace'), PDFName.of('DeviceRGB'));
        }
        dict.delete(PDFName.of('DecodeParms'));
        pdf.context.assign(image.ref, PDFRawStream.of(dict, result.data));
      }
    } catch {
      // A browser-incompatible JPEG can still be valid in a PDF reader.
    }
  }
};

const rasterizePdf = async (options: {
  data: ArrayBuffer;
  original: PDFDocument;
  preset: Preset;
  report: (progress: { current: number; total: number }) => void;
}) => {
  const { data, original, preset, report } = options;
  const { getDocument, GlobalWorkerOptions } = await import('pdfjs-dist');
  GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url,
  ).href;
  const assetBase = new URL('/pdfjs/', window.location.origin);
  const task = getDocument({
    data,
    stopAtErrors: true,
    wasmUrl: new URL('wasm/', assetBase).href,
    cMapUrl: new URL('cmaps/', assetBase).href,
    cMapPacked: true,
    standardFontDataUrl: new URL('standard_fonts/', assetBase).href,
  });
  const canvas = document.createElement('canvas');

  try {
    const source = await task.promise;
    const output = await PDFDocument.create({ updateMetadata: false });
    // Maximum mode rebuilds the pages. Carry document-level metadata forward for the optional cleanup.
    const info = original.context.trailerInfo.Info;
    const metadataKey = PDFName.of('Metadata');
    const metadata = original.catalog.get(metadataKey);
    const copier = PDFObjectCopier.for(original.context, output.context);
    output.context.trailerInfo.Info = info && copier.copy(info);
    if (metadata) {
      output.catalog.set(metadataKey, copier.copy(metadata));
    }

    for (let current = 1; current <= source.numPages; current += 1) {
      report({ current, total: source.numPages });
      // Reuse one canvas and wait for each page before advancing.
      /* oxlint-disable no-await-in-loop */
      const page = await source.getPage(current);
      const size = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale: preset.dpi / 72 });
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      await page.render({ canvas, viewport }).promise;
      const image = await output.embedJpg(await encodeJpeg(canvas, preset.quality));
      /* oxlint-enable no-await-in-loop */
      output.addPage([size.width, size.height]).drawImage(image, {
        x: 0,
        y: 0,
        width: size.width,
        height: size.height,
      });
      page.cleanup();
    }
    return output;
  } finally {
    canvas.width = 0;
    canvas.height = 0;
    await task.destroy();
  }
};

export const compressPdf = async (options: {
  file: File;
  mode: 'recommended' | 'maximum';
  preset: Preset;
  removeMetadata: boolean;
  report: (progress: { current: number; total: number }) => void;
}) => {
  const { file, mode, preset, removeMetadata, report } = options;
  const data = await file.arrayBuffer();
  const original = await loadPdf(data);
  const pdf =
    mode === 'maximum' ? await rasterizePdf({ data, original, preset, report }) : original;

  if (mode === 'recommended') {
    await compressJpegImages(pdf, preset);
  }

  const output = await savePdf({ pdf, removeMetadata });
  if (getPdfSavings(file.size, output.length).optimized) {
    return new Blob([new Uint8Array(output)], { type: 'application/pdf' });
  }
  if (!removeMetadata) {
    return file;
  }

  const originalForCleanup = mode === 'maximum' ? original : await loadPdf(data);
  const cleaned = await savePdf({ pdf: originalForCleanup, removeMetadata });
  return new Blob([new Uint8Array(cleaned)], { type: 'application/pdf' });
};
