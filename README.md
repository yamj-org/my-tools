# MyToolkits

Everyday tools in one Next.js site. Every tool runs in the browser except the IP lookup, which goes through a small API route.

| Tool | Path | What it does |
| --- | --- | --- |
| QR code generator | `/tools/qr-code-generator` | URL, text, email, phone, SMS, WiFi, contact card, location and event codes. Colors, margin, error correction and logo. PNG, JPG or SVG download, copy image, saved history. |
| PNG ↔ WebP converter | `/tools/image-converter` | Bulk convert PNG, JPG and WebP (also reads GIF, BMP, AVIF) to WebP, PNG or JPG with a quality slider (default 90), drag and drop, before/after sizes, single or ZIP download. Runs on a canvas in the browser. |
| Image metadata remover | `/tools/remove-image-metadata` | Inspect and remove JPG, PNG and WebP metadata without re-encoding, with optional color profile retention. |
| PDF compressor | `/tools/compress-pdf` | Shrink PDFs in your browser while keeping text selectable, or rasterize pages for maximum compression. |
| What is my IP | `/tools/what-is-my-ip` | Public IPv4 and IPv6, location, ISP, time zone and ASN, plus a lookup for any IP. |
| Random Wheel | `/tools/random-wheel` | Fair random spins with `crypto.getRandomValues`, shuffle, A–Z sort, winners history, option to remove the winner. |
| Text diff | `/tools/text-diff` | Character, word or line diff, inline or side by side, ignore case and whitespace, live word, character, line, sentence and paragraph counts. |
| JS beautify | `/tools/js-beautify` | Formats JavaScript, JSON, CSS and HTML with indent, tabs, brace style and wrap options. |
| Markdown editor | `/tools/markdown-editor` | Live GitHub Flavored Markdown preview, formatting toolbar, copy or download as Markdown or HTML, autosaved draft. |

The interface is available in English and Vietnamese (`/vi/...`) and follows the system light or dark theme.

## Stack

Next.js 16 (App Router), React 19, Tailwind CSS 4, next-intl, TypeScript, Vitest (unit and browser tests), Playwright (end-to-end tests). Libraries per tool: `qrcode`, `diff`, `js-beautify`, `marked` with `dompurify`, `fflate`.

## Getting started

Requires Node.js 24 or later and [pnpm](https://pnpm.io) 12.

```shell
pnpm install
pnpm run dev
```

Open http://localhost:3000.

## Scripts

| Script | Purpose |
| --- | --- |
| `pnpm run dev` | Development server |
| `pnpm run build-local` | Production build |
| `pnpm run lint` | Lint, format and type-aware checks |
| `pnpm run check:types` | TypeScript |
| `pnpm run check:deps` | Unused files, exports and dependencies (knip) |
| `pnpm run check:i18n` | Missing or unused translations |
| `pnpm run test` | Unit and browser component tests |
| `pnpm run test:e2e` | Playwright end-to-end tests |

## Environment variables

All variables are validated in `src/libs/Env.ts`.

| Variable | Default | Purpose |
| --- | --- | --- |
| `IP_GEO_API_URL` | `https://ipwho.is` | Geo lookup service used by `/api/ip` |
| `IP_GEO_API_TIMEOUT_MS` | `4000` | Timeout for the geo lookup |
| `NEXT_PUBLIC_APP_URL` | | Public URL, used for the sitemap |

Sentry, Better Stack and PostHog variables are optional.

The IP page reads the client address from the `cf-connecting-ip`, `x-real-ip` or `x-forwarded-for` header, so deploy behind a proxy that sets one of them (Vercel and Cloudflare do).

## Adding a tool

1. Add an entry to `TOOLS` in `src/utils/ToolRegistry.ts`. It drives the hub, the sidebar and the sitemap.
2. Add its name and description to `src/hooks/useToolLabels.ts` and to the `Tools` namespace in `src/locales/en.json` and `vi.json`.
3. Create `src/app/[locale]/(tools)/tools/<slug>/page.tsx` with a `<Name>Page` namespace for its metadata.
4. Put pure logic in `src/libs/tools/` with a co-located `*.test.ts`, and the UI in `src/components/tools/`. Use a `next/dynamic` loader with `ssr: false` when the tool reads `localStorage` or other browser-only APIs.

## Credits

Built on [Next.js Boilerplate](https://github.com/ixartz/Next-js-Boilerplate) by Ixartz (MIT).
