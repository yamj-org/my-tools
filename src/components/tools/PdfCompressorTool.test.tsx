import { NextIntlClientProvider } from 'next-intl';
import { PDFDocument } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { getPdfJpegImages, loadPdf, PDF_LEVELS } from '@/libs/tools/PdfCompress';
import { createCompactPdf } from '@/libs/tools/PdfCompress.test-utils';
import { compressPdf } from '@/libs/tools/PdfCompressBrowser';
import messages from '@/locales/en.json';
import { PdfCompressorTool } from './PdfCompressorTool';

describe('PDF compressor tool', () => {
  it('switches mode and level and toggles metadata clearing', async () => {
    await render(
      <NextIntlClientProvider locale="en" messages={messages}>
        <PdfCompressorTool />
      </NextIntlClientProvider>,
    );
    await expect.element(page.getByLabelText('Choose PDFs')).toBeInTheDocument();
    await expect.element(page.getByRole('radio', { name: 'Recommended' })).toBeChecked();
    await page.getByText('Maximum', { exact: true }).click();
    await expect.element(page.getByText(/non-selectable and non-searchable/u)).toBeVisible();
    await page.getByText('High', { exact: true }).click();
    await expect.element(page.getByRole('radio', { name: 'High' })).toBeChecked();
    const metadata = page.getByRole('checkbox', { name: 'Clear document metadata' });
    await metadata.click();
    await expect.element(metadata).toBeChecked();

    const pdf = await PDFDocument.create();
    pdf.addPage([100, 100]).drawRectangle({ x: 10, y: 10, width: 60, height: 60 });
    pdf.setTitle('Large original metadata '.repeat(1000));
    const bytes = new Uint8Array(await pdf.save({ useObjectStreams: false }));
    await userEvent.upload(page.getByLabelText('Choose PDFs'), [
      new File([bytes], 'sample.pdf', { type: 'application/pdf' }),
    ]);
    await page.getByRole('button', { name: 'Compress PDFs' }).click();
    await expect.element(page.getByText(/% saved/u)).toBeVisible();
    await expect.element(page.getByRole('button', { name: 'Download', exact: true })).toBeVisible();
  });

  it('reports metadata removal when the PDF does not shrink', async () => {
    await render(
      <NextIntlClientProvider locale="en" messages={messages}>
        <PdfCompressorTool />
      </NextIntlClientProvider>,
    );
    await page.getByRole('checkbox', { name: 'Clear document metadata' }).click();
    await userEvent.upload(page.getByLabelText('Choose PDFs'), createCompactPdf());
    await page.getByRole('button', { name: 'Compress PDFs' }).click();
    await expect.element(page.getByText(messages.PdfCompressor.metadata_removed)).toBeVisible();
  });
});

const createNoisyPdf = async () => {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 480;
  const context = canvas.getContext('2d', { alpha: false });
  if (!context) {
    throw new Error('Canvas is unavailable');
  }
  const imageData = context.createImageData(canvas.width, canvas.height);
  let seed = 42;
  const nextByte = () => {
    seed = (seed * 16_807) % 2_147_483_647;
    return seed % 256;
  };
  for (let offset = 0; offset < imageData.data.length; offset += 4) {
    imageData.data[offset] = nextByte();
    imageData.data[offset + 1] = nextByte();
    imageData.data[offset + 2] = nextByte();
    imageData.data[offset + 3] = 255;
  }
  context.putImageData(imageData, 0, 0);
  const pdf = await PDFDocument.create({ updateMetadata: false });
  const image = await pdf.embedJpg(canvas.toDataURL('image/jpeg', 1));
  pdf.addPage([160, 120]).drawImage(image, { width: 160, height: 120 });
  pdf.addPage([120, 200]);
  return new File([new Uint8Array(await pdf.save())], 'noisy.pdf', { type: 'application/pdf' });
};

describe('PDF compression in the browser', () => {
  const options = { preset: PDF_LEVELS.high, removeMetadata: false, report: () => {} };

  it('reduces a noisy RGB JPEG in recommended mode', async () => {
    const file = await createNoisyPdf();
    const result = await compressPdf({ ...options, file, mode: 'recommended' });
    const output = await loadPdf(await result.arrayBuffer());

    expect(result.size).toBeLessThan(file.size);
    expect(output.getPageCount()).toBe(2);
    expect(getPdfJpegImages(output)).toHaveLength(1);
  });

  it('preserves page count and dimensions when maximum mode rasterizes pages', async () => {
    const file = await createNoisyPdf();
    const result = await compressPdf({ ...options, file, mode: 'maximum' });
    const output = await loadPdf(await result.arrayBuffer());

    expect(result.size).toBeLessThan(file.size);
    expect(output.getPages().map((pdfPage) => pdfPage.getSize())).toStrictEqual([
      { width: 160, height: 120 },
      { width: 120, height: 200 },
    ]);
    expect(getPdfJpegImages(output)).toHaveLength(2);
  });

  it('cleans the original pages when rasterizing increases the size', async () => {
    const file = createCompactPdf();
    const result = await compressPdf({
      ...options,
      file,
      mode: 'maximum',
      removeMetadata: true,
    });
    const output = await loadPdf(await result.arrayBuffer());

    expect(result.size).toBeGreaterThanOrEqual(file.size);
    expect(output.context.trailerInfo.Info).toBeUndefined();
    expect(output.getPage(0).getSize()).toStrictEqual({ width: 100, height: 200 });
    expect(getPdfJpegImages(output)).toHaveLength(0);
  });
});
