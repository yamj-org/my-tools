import type { KnipConfig } from 'knip';

const config: KnipConfig = {
  // Files to exclude from Knip analysis
  // public/assets (the vendored design kit) and public/home are served by URL from the home layout, never imported
  ignore: ['src/libs/I18n.ts', 'src/types/I18n.ts', 'public/assets/**', 'public/home/**'],
  // Include custom Playwright test file suffixes
  playwright: {
    entry: ['tests/**/*.@(integ|e2e).ts'],
  },
  compilers: {
    // Treat both `@import` and Tailwind `@plugin` as imports
    css: (text: string) =>
      [...text.matchAll(/@(?:import|plugin)\s+([^;]+)/gu)]
        .map((match) => `import ${match[1]}`)
        .join('\n'),
  },
  treatConfigHintsAsErrors: true,
};

export default config;
