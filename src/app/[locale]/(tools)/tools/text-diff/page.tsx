import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ToolHeader } from '@/components/ToolHeader';
import { TextDiffTool } from '@/components/tools/TextDiffTool';

type TextDiffPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata(props: TextDiffPageProps): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: 'TextDiffPage' });

  return {
    title: t('meta_title'),
    description: t('meta_description'),
  };
}

export default async function TextDiffPage(props: TextDiffPageProps) {
  const { locale } = await props.params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'TextDiffPage' });

  return (
    <>
      <ToolHeader title={t('meta_title')} description={t('meta_description')} />
      <TextDiffTool />
    </>
  );
}
