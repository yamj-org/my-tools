import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { HomeHero, HomeNav } from '@/components/home/HomeHero';
import {
  HomeClosing,
  HomeDetails,
  HomeImages,
  HomeQuestions,
  HomeStatement,
  HomeTools,
} from '@/components/home/HomeSections';
import { AppConfig } from '@/utils/AppConfig';

type HomePageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata(props: HomePageProps): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({
    locale,
    namespace: 'HomePage',
  });
  const title = `${AppConfig.name}: ${t('meta_title')}`;

  return {
    title: { absolute: title },
    description: t('meta_description'),
    openGraph: {
      type: 'website',
      title,
      description: t('meta_description'),
      images: [{ url: '/home/share.jpg', width: 1440, height: 900 }],
    },
    twitter: { card: 'summary_large_image' },
  };
}

export default async function HomePage(props: HomePageProps) {
  const { locale } = await props.params;
  setRequestLocale(locale);

  return (
    <>
      <HomeNav />
      <main id="top">
        <HomeHero />
        <HomeTools />
        <HomeImages />
        <HomeStatement />
        <HomeDetails />
        <HomeQuestions />
      </main>
      <HomeClosing />
    </>
  );
}
