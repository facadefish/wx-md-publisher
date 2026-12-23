import { describe, it, expect } from 'vitest';
import { generateThemeCss, builtinThemes, normalizeTheme } from '../themes';
import { renderMarkdown } from '../../utils/markdown';

describe('generateThemeCss', () => {
  it('generates css containing all key selectors', () => {
    const css = generateThemeCss(builtinThemes[0]);
    expect(css).toContain('.wx-article');
    expect(css).toContain('.wx-title');
    expect(css).toContain('.wx-code');
    expect(css).toContain('.wx-quote');
  });

  it('respects paragraph spacing and code dark mode', () => {
    const t = { ...builtinThemes[0], paraSpacing: 30, codeStyle: 'dark' as const };
    const css = generateThemeCss(t);
    expect(css).toContain('margin: 30px 0');
    expect(css).toContain('#24292e');
  });

  it('applies letter spacing and text indent', () => {
    const t = { ...builtinThemes[0], letterSpacing: 2, textIndent: 32 };
    const css = generateThemeCss(t);
    expect(css).toContain('letter-spacing: 2px');
    expect(css).toContain('text-indent: 32px');
  });

  it('恶意颜色与非法数值回退或钳制，不能闭合 style', () => {
    const t = {
      ...builtinThemes[0],
      accentColor: 'red } </style><img src=x onerror=alert(1)>',
      fontSize: '16px; background:url(javascript:alert(1))' as unknown as number,
      lineHeight: Number.NaN,
      imageRadius: -500,
    };
    const css = generateThemeCss(t);
    expect(css).not.toContain('</style>');
    expect(css).not.toContain('javascript:');
    expect(css).toContain(`color: ${builtinThemes[0].accentColor}`);
    expect(css).toContain(`font-size: ${builtinThemes[0].fontSize}px`);
    expect(css).toContain(`line-height: ${builtinThemes[0].lineHeight}`);
    expect(css).toContain('border-radius: 0px');
  });

  it('normalizeTheme 白名单重建字段并限制字体和枚举', () => {
    const normalized = normalizeTheme({
      id: 'custom_test', name: '测试',
      fontFamily: 'body { background: url(javascript:alert(1)) }',
      codeStyle: 'invalid' as never,
      quoteStyle: 'invalid' as never,
      titleWeight: 12345,
      unexpected: 'discard-me',
    } as Parameters<typeof normalizeTheme>[0]);
    expect(normalized.fontFamily).toBe(builtinThemes[0].fontFamily);
    expect(normalized.codeStyle).toBe('light');
    expect(normalized.quoteStyle).toBe('bar');
    expect(normalized.titleWeight).toBe(900);
    expect(normalized).not.toHaveProperty('unexpected');
  });
});

describe('renderMarkdown', () => {
  it('renders full article with inline styles', () => {
    const { html, title } = renderMarkdown('# 你好\n\n**加粗** 和 *斜体*\n\n```\ncode\n```\n', '');
    expect(title).toBe('你好');
    expect(html).toContain('<strong>加粗</strong>');
    expect(html).toContain('<em>斜体</em>');
    expect(html).toContain('wx-code');
  });
});
