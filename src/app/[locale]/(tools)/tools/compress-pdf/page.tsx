import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ToolHeader } from '@/components/ToolHeader';
import { PdfCompressorTool } from '@/components/tools/PdfCompressorTool';

type PdfCompressorPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata(props: PdfCompressorPageProps): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: 'PdfCompressorPage' });

  return {
    title: t('meta_title'),
    description: t('meta_description'),
  };
}

export default async function PdfCompressorPage(props: PdfCompressorPageProps) {
  const { locale } = await props.params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'PdfCompressorPage' });

  return (
    <>
      <ToolHeader title={t('meta_title')} description={t('meta_description')} />
      <PdfCompressorTool />
    </>
  );
}
