import type { PDFObject } from 'pdf-lib';
import {
  PDFArray,
  PDFDict,
  PDFDocument,
  PDFName,
  PDFNull,
  PDFNumber,
  PDFRawStream,
  PDFRef,
} from 'pdf-lib';
import { getSavingsPercent } from './ImageConvert';

// Low favors fidelity; Medium balances size and detail; High favors smaller files.
// DPI applies in Maximum mode. The edge limit applies only to embedded JPEGs.
export const PDF_LEVELS = {
  low: { quality: 0.85, maxEdge: 2400, dpi: 150 },
  medium: { quality: 0.7, maxEdge: 1600, dpi: 110 },
  high: { quality: 0.5, maxEdge: 1000, dpi: 80 },
};

export const getPdfSavings = (before: number, after: number) => ({
  optimized: after < before,
  percent: Math.max(0, getSavingsPercent(before, after)),
});

export const fitPdfImage = (options: { width: number; height: number; maxEdge: number }) => {
  const { width, height, maxEdge } = options;
  const scale = Math.min(1, maxEdge / Math.max(width, height));
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
};

const imageKeys = new Set([
  'Type',
  'Subtype',
  'Width',
  'Height',
  'ColorSpace',
  'BitsPerComponent',
  'Filter',
  'Length',
  'DecodeParms',
  'Interpolate',
  'Intent',
  'Name',
  'Metadata',
  'SMask',
]);

const isRgbIccColorSpace = (colorSpace: PDFArray) => {
  if (colorSpace.size() !== 2 || colorSpace.get(0) !== PDFName.of('ICCBased')) {
    return false;
  }

  const profileRef = colorSpace.get(1);
  if (!(profileRef instanceof PDFRef)) {
    return false;
  }

  const profile = colorSpace.lookup(1);
  const components = profile instanceof PDFRawStream && profile.dict.lookup(PDFName.of('N'));
  return components instanceof PDFNumber && components.asNumber() === 3;
};

const isRgbColorSpace = (colorSpace: PDFObject | undefined) =>
  colorSpace === PDFName.of('DeviceRGB') ||
  (colorSpace instanceof PDFArray && isRgbIccColorSpace(colorSpace));

const isEmptyJpegDecodeParams = (params: PDFObject | undefined) =>
  params === PDFNull || (params instanceof PDFDict && params.keys().length === 0);

const hasCompatibleSoftMask = (dict: PDFDict) => {
  const ref = dict.get(PDFName.of('SMask'), true);
  if (ref === undefined) {
    return true;
  }
  const mask = dict.context.lookup(ref);
  return (
    ref instanceof PDFRef &&
    mask instanceof PDFRawStream &&
    mask.dict.get(PDFName.of('Matte'), true) === undefined
  );
};

/**
 * Selects eight-bit JPEG image streams that can be safely rewritten.
 * @param pdf The source document.
 * @returns The eligible streams and their dimensions.
 */
export const getPdfJpegImages = (pdf: PDFDocument) => {
  const objects = pdf.context.enumerateIndirectObjects();
  const masks = new Set<PDFRef>();

  for (const [, object] of objects) {
    const dict = object instanceof PDFRawStream ? object.dict : object;
    if (dict instanceof PDFDict) {
      for (const key of ['Mask', 'SMask']) {
        const mask = dict.get(PDFName.of(key));
        if (mask instanceof PDFRef) {
          masks.add(mask);
        }
      }
    }
  }

  return objects.flatMap(([ref, object]) => {
    if (!(object instanceof PDFRawStream) || masks.has(ref)) {
      return [];
    }

    const { dict } = object;
    const lookup = (key: string) => dict.lookup(PDFName.of(key));
    const bits = lookup('BitsPerComponent');
    const width = lookup('Width');
    const height = lookup('Height');
    const filter = lookup('Filter');
    const jpegFilter =
      filter instanceof PDFArray && filter.size() === 1 ? filter.lookup(0) : filter;
    const paramsEntry = dict.get(PDFName.of('DecodeParms'));
    const params = pdf.context.lookup(paramsEntry);
    const jpegParams =
      params instanceof PDFArray && params.size() === 1 ? params.lookup(0) : params;
    const colorSpace = lookup('ColorSpace');
    const grayscale = colorSpace === PDFName.of('DeviceGray');

    if (
      dict.get(PDFName.of('Subtype')) !== PDFName.of('Image') ||
      jpegFilter !== PDFName.of('DCTDecode') ||
      (!grayscale && !isRgbColorSpace(colorSpace)) ||
      !hasCompatibleSoftMask(dict) ||
      !(bits instanceof PDFNumber) ||
      bits.asNumber() !== 8 ||
      !(width instanceof PDFNumber) ||
      !(height instanceof PDFNumber) ||
      ![width.asNumber(), height.asNumber()].every(
        (size) => Number.isSafeInteger(size) && size > 0,
      ) ||
      (paramsEntry !== undefined && !isEmptyJpegDecodeParams(jpegParams)) ||
      !dict.keys().every((key) => imageKeys.has(key.decodeText()))
    ) {
      return [];
    }

    return [{ ref, stream: object, width: width.asNumber(), height: height.asNumber(), grayscale }];
  });
};

/**
 * Removes the document Info dictionary and metadata streams from the catalog and images.
 * @param pdf The document to clean.
 */
const clearPdfMetadata = (pdf: PDFDocument) => {
  const info = pdf.context.trailerInfo.Info;
  const metadataKey = PDFName.of('Metadata');
  const metadata = [info, pdf.catalog.get(metadataKey)];

  delete pdf.context.trailerInfo.Info;
  pdf.catalog.delete(metadataKey);
  for (const [, object] of pdf.context.enumerateIndirectObjects()) {
    if (
      object instanceof PDFRawStream &&
      object.dict.get(PDFName.of('Subtype')) === PDFName.of('Image')
    ) {
      metadata.push(object.dict.get(metadataKey));
      object.dict.delete(metadataKey);
    }
  }

  for (const object of metadata) {
    if (object instanceof PDFRef) {
      pdf.context.delete(object);
    }
  }
};

export const loadPdf = async (data: ArrayBuffer) => {
  const pdf = await PDFDocument.load(data, { updateMetadata: false, throwOnInvalidObject: true });
  if (pdf.getPageCount() === 0) {
    throw new Error('PDF has no pages');
  }
  return pdf;
};

export const savePdf = async (options: { pdf: PDFDocument; removeMetadata: boolean }) => {
  if (options.removeMetadata) {
    clearPdfMetadata(options.pdf);
  }
  return await options.pdf.save({ useObjectStreams: true, updateFieldAppearances: false });
};
