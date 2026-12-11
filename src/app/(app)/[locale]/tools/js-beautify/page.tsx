import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ToolHeader } from '@/components/ToolHeader';
import { CodeBeautifyTool } from '@/components/tools/CodeBeautifyTool';

type JsBeautifyPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata(props: JsBeautifyPageProps): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: 'JsBeautifyPage' });

  return {
    title: t('meta_title'),
    description: t('meta_description'),
  };
}

export default async function JsBeautifyPage(props: JsBeautifyPageProps) {
  const { locale } = await props.params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'JsBeautifyPage' });

  return (
    <>
      <ToolHeader title={t('meta_title')} description={t('meta_description')} />
      <CodeBeautifyTool />
    </>
  );
}
