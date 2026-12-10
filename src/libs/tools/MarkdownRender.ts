import DOMPurify from 'dompurify';
import { marked } from 'marked';

/**
 * Converts Markdown to sanitized HTML. Runs in the browser only, as DOMPurify needs the DOM.
 * @param markdown The Markdown source, with GitHub Flavored Markdown enabled.
 * @returns The HTML, safe to inject into the page.
 */
export const renderMarkdown = (markdown: string) =>
  DOMPurify.sanitize(marked.parse(markdown, { async: false, gfm: true }));
