import type { Metadata, Viewport } from 'next';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { KitScripts } from '@/components/home/KitScripts';
import { routing } from '@/libs/I18nRouting';
import { fontVariables } from '@/styles/Fonts';
import { AppConfig } from '@/utils/AppConfig';

// The hub is a landing page built on the design kit in public/assets (system, motion, layout,
// moments and diagrams). It has its own root layout, so the kit's global styles never reach the
// tool screens: moving between the two is a full page load.
//
// Deal (tasteskill): software · hero triptych · palette forest-pale-lime · type Onest + JetBrains Mono
// · nav-centre · footer-columns · close-word · rhythm space · buttons solid · mark arc · radius soft
// · ground sand · moment letters-assemble (the statement section).

export const metadata: Metadata = {
  title: {
    template: `%s | ${AppConfig.name}`,
    default: AppConfig.name,
  },
  icons: [
    { rel: 'apple-touch-icon', url: '/apple-touch-icon.png' },
    { rel: 'icon', type: 'image/png', sizes: '32x32', url: '/favicon-32x32.png' },
    { rel: 'icon', type: 'image/png', sizes: '16x16', url: '/favicon-16x16.png' },
    { rel: 'icon', url: '/favicon.ico' },
  ],
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#0f1f10',
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

const KIT_STYLESHEETS = [
  '/assets/system.css',
  '/assets/ui/cards.css',
  '/assets/motion/motion.css',
  '/assets/backgrounds/backgrounds.css',
  '/assets/layout/layout.css',
  '/assets/icons/icon.css',
  '/assets/ui/base.css',
  '/assets/diagrams/diagram.css',
  '/assets/moments/letters-assemble/moment.css',
];

// The palette and type tokens exactly as the kit's start.mjs printed them for this deal.
const PALETTE = `:root {
  --p-bg: #0f1f10; --p-surface: #162a17; --p-ink: #ffffff; --p-muted: #9aa39a;
  --p-accent: #c6f19d; --p-accent-ink: #0f1f10; --p-action: #c6f19d; --p-action-ink: #0f1f10;
  --p-inv-bg: #ffffff; --p-inv-surface: #ecedec; --p-inv-ink: #0f1f10; --p-inv-muted: #606c60;
  --p-inv-accent: #0f1f10; --p-inv-accent-ink: #ffffff; --p-inv-action: #0f1f10; --p-inv-action-ink: #ffffff;
  --font-display: var(--font-onest), system-ui, sans-serif;
  --font-text: var(--font-onest), system-ui, sans-serif;
  --font-mono: var(--font-jetbrains-mono), ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace;
  --display-weight: 400;
  --display-tracking: -0.035em;
  --display-tracking-xl: -0.04em;
}`;

// The hero's entrance waits for motion.js (the 700 ms mark shows the words if it is late); the
// moments guard does the same for the statement.
const HEAD_SCRIPT = `document.documentElement.classList.add('m-enter','mo-js');setTimeout(()=>document.documentElement.classList.add('m-enter-done'),700);setTimeout(()=>document.documentElement.classList.add('mo-safe'),2500)`;

export default async function HomeLayout(props: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await props.params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  return (
    // The head script adds the kit's state classes to <html> before React hydrates.
    <html
      suppressHydrationWarning
      lang={locale}
      className={fontVariables}
      data-type="software"
      data-radius="soft"
      data-ground="sand"
      data-buttons="solid"
      data-motion=""
    >
      <head>
        <meta name="site-kind" content="software" />
        <meta name="page-type" content="software" />
        {/* The kit is plain CSS and JS in public/assets, loaded as files in the order it requires. */}
        {KIT_STYLESHEETS.map((href) => (
          <link key={href} rel="stylesheet" href={href} />
        ))}
        {/* PALETTE and HEAD_SCRIPT are constants in this file; no input reaches them. */}
        {/* oxlint-disable-next-line react/no-danger */}
        <style dangerouslySetInnerHTML={{ __html: PALETTE }} />
        {/* oxlint-disable-next-line next/no-css-tags */}
        <link rel="stylesheet" href="/home/home.css" />
        {/* oxlint-disable-next-line react/no-danger */}
        <script dangerouslySetInnerHTML={{ __html: HEAD_SCRIPT }} />
        {/* The grounds' tokens must be set before the first paint, so this one runs in place. */}
        {/* oxlint-disable-next-line next/no-sync-scripts */}
        <script src="/assets/backgrounds/backgrounds.js" />
        <link rel="modulepreload" href="/assets/moments/moments.js" />
        <link rel="modulepreload" href="/assets/moments/lib.js" />
        <link rel="modulepreload" href="/assets/moments/letters-assemble/moment.js" />
      </head>
      <body>
        <NextIntlClientProvider>{props.children}</NextIntlClientProvider>
        <KitScripts />
      </body>
    </html>
  );
}
