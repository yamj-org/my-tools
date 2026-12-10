import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ToolHeader } from '@/components/ToolHeader';
import { ImageConverterTool } from '@/components/tools/ImageConverterTool';

type ImageConverterPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata(props: ImageConverterPageProps): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: 'ImageConverterPage' });

  return {
    title: t('meta_title'),
    description: t('meta_description'),
  };
}

export default async function ImageConverterPage(props: ImageConverterPageProps) {
  const { locale } = await props.params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'ImageConverterPage' });

  return (
    <>
      <ToolHeader title={t('meta_title')} description={t('meta_description')} />
      <ImageConverterTool />
    </>
  );
}
