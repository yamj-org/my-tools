import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ToolHeader } from '@/components/ToolHeader';
import { ImageMetadataRemoverTool } from '@/components/tools/ImageMetadataRemoverTool';

type ImageMetadataRemoverPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata(props: ImageMetadataRemoverPageProps): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: 'ImageMetadataRemoverPage' });

  return {
    title: t('meta_title'),
    description: t('meta_description'),
  };
}

export default async function ImageMetadataRemoverPage(props: ImageMetadataRemoverPageProps) {
  const { locale } = await props.params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'ImageMetadataRemoverPage' });

  return (
    <>
      <ToolHeader title={t('meta_title')} description={t('meta_description')} />
      <ImageMetadataRemoverTool />
    </>
  );
}
