import jsBeautify from 'js-beautify';

export type CodeLanguage = 'javascript' | 'css' | 'html';

export type BraceStyle = 'collapse' | 'expand' | 'end-expand' | 'preserve-inline';

export type BeautifyOptions = {
  indentSize: number;
  indentWithTabs: boolean;
  braceStyle: BraceStyle;
  wrapLineLength: number;
  preserveNewlines: boolean;
};

/**
 * Formats JavaScript (including JSON), CSS or HTML source code.
 * The brace style only applies to JavaScript.
 * @param options The source code, its language and the formatting options.
 * @returns The formatted code.
 */
export const beautifyCode = (options: {
  code: string;
  language: CodeLanguage;
  settings: BeautifyOptions;
}) => {
  const common = {
    indent_size: options.settings.indentSize,
    indent_with_tabs: options.settings.indentWithTabs,
    wrap_line_length: options.settings.wrapLineLength,
    preserve_newlines: options.settings.preserveNewlines,
    max_preserve_newlines: 2,
    end_with_newline: true,
  };

  if (options.language === 'css') {
    return jsBeautify.css(options.code, common);
  }

  if (options.language === 'html') {
    return jsBeautify.html(options.code, { ...common, indent_inner_html: true });
  }

  return jsBeautify.js(options.code, { ...common, brace_style: options.settings.braceStyle });
};
