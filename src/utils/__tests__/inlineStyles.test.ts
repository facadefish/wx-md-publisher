// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { wechatifyArticle } from '../inlineStyles';

describe('wechatifyArticle', () => {
  it('内联普通样式并添加首尾边界节点', () => {
    const out = wechatifyArticle('<style>.wx-article{color:#333}.wx-title{font-size:24px}</style><article class="wx-article"><h1 class="wx-title">标题</h1></article>');
    expect(out).toContain('color: rgb(51, 51, 51)');
    expect(out).toContain('font-size: 24px');
    expect(out.match(/font-size:0/g)?.length ?? 0).toBe(2);
    expect(out).not.toContain('<style>');
  });

  it('解析 CSS 变量与回退值，并移除自定义属性', () => {
    const out = wechatifyArticle('<style>.wx-article{--brand:#123456;color:var(--brand)}.missing{color:var(--none,#abcdef)}</style><article class="wx-article"><p class="missing">文字</p></article>');
    expect(out).toContain('color: #123456');
    expect(out).toContain('color: #abcdef');
    expect(out).not.toContain('--brand');
  });

  it('转换图片尺寸并展平嵌套列表', () => {
    const out = wechatifyArticle('<article><img width="320" height="50%"><ul><li>一项<ul><li>子项</li></ul></li></ul></article>');
    expect(out).toContain('width: 320px');
    expect(out).toContain('height: 50%');
    expect(out).not.toContain('width="320"');
    expect(out).not.toMatch(/<li[^>]*>[^<]*<ul/);
  });

  it('伪元素实体化为带文本的 span', () => {
    const out = wechatifyArticle('<style>.wx-quote::before{content:"引";color:red}</style><article><blockquote class="wx-quote">正文</blockquote></article>');
    expect(out).toContain('<span aria-hidden="true"');
    expect(out).toContain('>引</span>');
  });
});
