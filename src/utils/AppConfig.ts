import type { LocalePrefixMode } from 'next-intl/routing';

/** Locale prefix strategy for next-intl routing. */
const localePrefix: LocalePrefixMode = 'as-needed';

/** Centralized application configuration */
export const AppConfig = {
  name: `Nguyen Duc's Toolkits`,
  i18n: {
    locales: ['en', 'vi'],
    defaultLocale: 'en',
    localePrefix,
  },
};
