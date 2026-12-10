import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ToolHeader } from '@/components/ToolHeader';
import { MarkdownEditorLoader } from '@/components/tools/MarkdownEditorLoader';

type MarkdownEditorPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata(props: MarkdownEditorPageProps): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: 'MarkdownEditorPage' });

  return {
    title: t('meta_title'),
    description: t('meta_description'),
  };
}

export default async function MarkdownEditorPage(props: MarkdownEditorPageProps) {
  const { locale } = await props.params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'MarkdownEditorPage' });

  return (
    <>
      <ToolHeader title={t('meta_title')} description={t('meta_description')} />
      <MarkdownEditorLoader />
    </>
  );
}
