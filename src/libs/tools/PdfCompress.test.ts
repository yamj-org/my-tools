import { PDFDocument, PDFName, PDFStream } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import {
  fitPdfImage,
  getPdfJpegImages,
  getPdfSavings,
  loadPdf,
  PDF_LEVELS,
  savePdf,
} from './PdfCompress';
import { createCompactPdf } from './PdfCompress.test-utils';
import { compressPdf } from './PdfCompressBrowser';

describe('PDF compression', () => {
  it('reduces quality, edge limit and DPI across levels', () => {
    for (const key of ['quality', 'maxEdge', 'dpi'] as const) {
      expect(PDF_LEVELS.low[key]).toBeGreaterThan(PDF_LEVELS.medium[key]);
      expect(PDF_LEVELS.medium[key]).toBeGreaterThan(PDF_LEVELS.high[key]);
    }
  });

  it('fits images without upscaling and reports savings only for smaller results', () => {
    expect(fitPdfImage({ width: 500, height: 2000, maxEdge: 1000 })).toStrictEqual({
      width: 250,
      height: 1000,
    });
    expect(fitPdfImage({ width: 5, height: 4, maxEdge: 1000 })).toStrictEqual({
      width: 5,
      height: 4,
    });
    expect(getPdfSavings(1000, 750)).toStrictEqual({ optimized: true, percent: 25 });
    expect(getPdfSavings(1000, 1000)).toStrictEqual({ optimized: false, percent: 0 });
    expect(getPdfSavings(1000, 2000)).toStrictEqual({ optimized: false, percent: 0 });
  });

  it('selects plain RGB JPEGs and skips masks, decode overrides and other filters', async () => {
    const pdf = await PDFDocument.create();
    const base = {
      Type: 'XObject',
      Subtype: 'Image',
      Filter: 'DCTDecode',
      ColorSpace: 'DeviceRGB',
      BitsPerComponent: 8,
      Width: 16,
      Height: 8,
    };
    const add = (attributes: Parameters<typeof pdf.context.stream>[1]) =>
      pdf.context.register(pdf.context.stream(Uint8Array.of(0xff, 0xd8), attributes));
    const rgb = add(base);
    const mask = add(base);
    const masked = add({ ...base, SMask: mask });
    const matteMask = add({ ...base, Matte: [0, 0, 0] });
    add({ ...base, SMask: matteMask });
    add({ ...base, SMask: 'None' });
    add({ ...base, ColorSpace: 'DeviceCMYK' });
    add({ ...base, Mask: [0, 255] });
    add({ ...base, Decode: [1, 0] });
    add({ ...base, DecodeParms: { ColorTransform: 0 } });
    add({ ...base, Filter: ['DCTDecode', 'FlateDecode'] });
    add({ ...base, Filter: 'FlateDecode' });
    expect(getPdfJpegImages(pdf).map(({ ref }) => ref)).toStrictEqual([rgb, masked]);
  });

  it('selects JPEGs with a single filter and empty decode parameters', async () => {
    const pdf = await PDFDocument.create();
    const { context } = pdf;
    const add = (attributes: Parameters<typeof context.stream>[1]) =>
      context.register(
        context.stream(Uint8Array.of(0xff, 0xd8), {
          Subtype: 'Image',
          Filter: ['DCTDecode'],
          ColorSpace: 'DeviceRGB',
          BitsPerComponent: 8,
          Width: 16,
          Height: 8,
          ...attributes,
        }),
      );
    const accepted = [null, {}, [null], [{}]].map((params) => add({ DecodeParms: params }));
    add({ DecodeParms: [{ ColorTransform: 0 }] });
    add({ DecodeParms: [null, null] });

    expect(getPdfJpegImages(pdf).map(({ ref }) => ref)).toStrictEqual(accepted);
  });

  it('selects JPEGs with indirect filters, color spaces and dimensions', async () => {
    const pdf = await PDFDocument.create();
    const { context } = pdf;
    const dct = context.register(PDFName.of('DCTDecode'));
    const filters = [dct, context.register(context.obj([dct]))];
    const refs = filters.map((filter) =>
      context.register(
        context.stream(Uint8Array.of(0xff, 0xd8), {
          Subtype: 'Image',
          Filter: filter,
          ColorSpace: context.register(PDFName.of('DeviceGray')),
          BitsPerComponent: context.register(context.obj(8)),
          Width: context.register(context.obj(16)),
          Height: context.register(context.obj(8)),
        }),
      ),
    );

    expect(
      getPdfJpegImages(pdf).map(({ ref, width, height, grayscale }) => ({
        ref,
        width,
        height,
        grayscale,
      })),
    ).toStrictEqual(refs.map((ref) => ({ ref, width: 16, height: 8, grayscale: true })));
  });

  it('selects grayscale and three-component ICC JPEGs with harmless entries', async () => {
    const pdf = await PDFDocument.create();
    const { context } = pdf;
    const profile = context.register(context.stream('', { N: 3 }));
    const cmyk = context.register(context.stream('', { N: 4 }));
    const indirect = context.register(context.obj(['ICCBased', profile]));
    const add = (colorSpace: string | (string | typeof profile)[] | typeof indirect) =>
      context.register(
        context.stream(Uint8Array.of(0xff, 0xd8), {
          Subtype: 'Image',
          Filter: 'DCTDecode',
          ColorSpace: colorSpace,
          BitsPerComponent: 8,
          Width: 16,
          Height: 8,
          Name: 'Image1',
          Metadata: context.register(context.stream('<private/>')),
        }),
      );
    const gray = add('DeviceGray');
    const rgbIcc = add(['ICCBased', profile]);
    const indirectIcc = add(indirect);
    add(['ICCBased', cmyk]);

    expect(getPdfJpegImages(pdf).map(({ ref, grayscale }) => ({ ref, grayscale }))).toStrictEqual([
      { ref: gray, grayscale: true },
      { ref: rgbIcc, grayscale: false },
      { ref: indirectIcc, grayscale: false },
    ]);
  });

  it('removes metadata from the trailer, catalog and image streams', async () => {
    const pdf = await PDFDocument.create();
    pdf.addPage([200, 300]).drawText('Selectable text');
    pdf.setTitle('Private title');
    const xmpKey = PDFName.of('Metadata');
    const xmp = pdf.context.register(
      pdf.context.stream('<private/>', { Type: 'Metadata', Subtype: 'XML' }),
    );
    pdf.catalog.set(xmpKey, xmp);
    const imageMetadata = pdf.context.register(pdf.context.stream('<image-private/>'));
    const image = pdf.context.register(
      pdf.context.stream('', { Subtype: 'Image', Filter: 'FlateDecode', Metadata: imageMetadata }),
    );
    const input = await loadPdf(new Uint8Array(await pdf.save()).buffer);
    const info = input.context.trailerInfo.Info;

    expect(input.getTitle()).toBe('Private title');
    const output = await loadPdf(
      new Uint8Array(await savePdf({ pdf: input, removeMetadata: true })).buffer,
    );
    expect(output.getPage(0).getSize()).toStrictEqual({ width: 200, height: 300 });
    const imageStream = output.context.lookup(image, PDFStream);
    expect([
      output.context.trailerInfo.Info,
      output.context.lookup(info),
      output.context.lookup(xmp),
      output.catalog.get(xmpKey),
      imageStream.dict.get(xmpKey),
      output.context.lookup(imageMetadata),
    ]).toStrictEqual([undefined, undefined, undefined, undefined, undefined, undefined]);
  });

  it('returns a cleaned PDF when recommended mode cannot reduce its size', async () => {
    const file = createCompactPdf();
    const options = {
      file,
      mode: 'recommended' as const,
      preset: PDF_LEVELS.medium,
      report: () => {},
    };

    await expect(compressPdf({ ...options, removeMetadata: false })).resolves.toBe(file);
    const cleaned = await compressPdf({ ...options, removeMetadata: true });
    expect(cleaned.size).toBeGreaterThanOrEqual(file.size);
    const output = await loadPdf(await cleaned.arrayBuffer());
    expect(output.context.trailerInfo.Info).toBeUndefined();
    expect(output.getPage(0).getSize()).toStrictEqual({ width: 100, height: 200 });
  });
});
