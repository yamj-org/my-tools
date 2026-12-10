import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ToolHeader } from '@/components/ToolHeader';
import { QrCodeLoader } from '@/components/tools/QrCodeLoader';

type QrCodeGeneratorPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata(props: QrCodeGeneratorPageProps): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: 'QrCodeGeneratorPage' });

  return {
    title: t('meta_title'),
    description: t('meta_description'),
  };
}

export default async function QrCodeGeneratorPage(props: QrCodeGeneratorPageProps) {
  const { locale } = await props.params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'QrCodeGeneratorPage' });

  return (
    <>
      <ToolHeader title={t('meta_title')} description={t('meta_description')} />
      <QrCodeLoader />
    </>
  );
}
