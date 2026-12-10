import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ToolHeader } from '@/components/ToolHeader';
import { WheelOfNamesLoader } from '@/components/tools/WheelOfNamesLoader';

type WheelOfNamesPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata(props: WheelOfNamesPageProps): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: 'WheelOfNamesPage' });

  return {
    title: t('meta_title'),
    description: t('meta_description'),
  };
}

export default async function WheelOfNamesPage(props: WheelOfNamesPageProps) {
  const { locale } = await props.params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'WheelOfNamesPage' });

  return (
    <>
      <ToolHeader title={t('meta_title')} description={t('meta_description')} />
      <WheelOfNamesLoader />
    </>
  );
}
