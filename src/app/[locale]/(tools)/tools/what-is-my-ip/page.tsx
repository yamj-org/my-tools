import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ToolHeader } from '@/components/ToolHeader';
import { IpLookupLoader } from '@/components/tools/IpLookupLoader';

type WhatIsMyIpPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata(props: WhatIsMyIpPageProps): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: 'WhatIsMyIpPage' });

  return {
    title: t('meta_title'),
    description: t('meta_description'),
  };
}

export default async function WhatIsMyIpPage(props: WhatIsMyIpPageProps) {
  const { locale } = await props.params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'WhatIsMyIpPage' });

  return (
    <>
      <ToolHeader title={t('meta_title')} description={t('meta_description')} />
      <IpLookupLoader />
    </>
  );
}
