import { describe, expect, it } from 'vitest';
import type { BeautifyOptions } from './CodeBeautify';
import { beautifyCode } from './CodeBeautify';

const settings: BeautifyOptions = {
  indentSize: 2,
  indentWithTabs: false,
  braceStyle: 'collapse',
  wrapLineLength: 0,
  preserveNewlines: true,
};

describe(beautifyCode, () => {
  it('formats minified JavaScript', () => {
    expect(
      beautifyCode({
        code: 'function a(b){if(b){return 1}return 2}',
        language: 'javascript',
        settings,
      }),
    ).toBe('function a(b) {\n  if (b) {\n    return 1\n  }\n  return 2\n}\n');
  });

  it('formats JSON with the JavaScript formatter', () => {
    expect(beautifyCode({ code: '{"a":1,"b":[1,2]}', language: 'javascript', settings })).toBe(
      '{\n  "a": 1,\n  "b": [1, 2]\n}\n',
    );
  });

  it('formats CSS rules', () => {
    expect(beautifyCode({ code: 'a{color:red;margin:0}', language: 'css', settings })).toBe(
      'a {\n  color: red;\n  margin: 0\n}\n',
    );
  });

  it('indents nested HTML', () => {
    expect(beautifyCode({ code: '<ul><li>One</li></ul>', language: 'html', settings })).toBe(
      '<ul>\n  <li>One</li>\n</ul>\n',
    );
  });

  it('indents with tabs when asked', () => {
    expect(
      beautifyCode({
        code: 'a{color:red}',
        language: 'css',
        settings: { ...settings, indentWithTabs: true },
      }),
    ).toBe('a {\n\tcolor: red\n}\n');
  });

  it('puts braces on their own line with the expand style', () => {
    expect(
      beautifyCode({
        code: 'if(a){b()}',
        language: 'javascript',
        settings: { ...settings, braceStyle: 'expand' },
      }),
    ).toBe('if (a)\n{\n  b()\n}\n');
  });
});
