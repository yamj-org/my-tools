import { JetBrains_Mono, Onest } from 'next/font/google';

// The two faces, shared by both root layouts (the tool screens and the hub) so the browser keeps one
// copy of each file. Only Latin and Vietnamese are preloaded; other characters still load on demand.
const onest = Onest({ subsets: ['latin', 'vietnamese'], variable: '--font-onest' });

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-jetbrains-mono',
});

/** The class names that set --font-onest and --font-jetbrains-mono on <html>. */
export const fontVariables = `${onest.variable} ${jetbrainsMono.variable}`;
