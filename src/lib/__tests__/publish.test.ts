// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';

describe('发布正文图片', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('逐张报告上传失败并保留成功图片的替换结果', async () => {
    const publish = await import('../publish');
    expect(publish).toHaveProperty('uploadArticleImages');
    const uploadArticleImages = publish.uploadArticleImages;
    expect(typeof uploadArticleImages).toBe('function');

    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ success: true, url: 'https://mmbiz.qpic.cn/ok' })))
      .mockResolvedValueOnce(new Response(JSON.stringify({ success: false, error: '图片过大' })));
    vi.stubGlobal('fetch', fetchMock);
    const html = '<article><img src="https://example.com/a.png"><img src="https://example.com/b.png"></article>';
    const result = await uploadArticleImages(html);

    expect(result.failures).toHaveLength(1);
    expect(result.failures[0].error).toContain('图片过大');
    expect(result.html).toContain('src="https://mmbiz.qpic.cn/ok"');
    expect(result.html).toContain('src="https://example.com/b.png"');
  });

  it('只替换完整 src 属性，不受 URL 子串顺序影响', async () => {
    const { uploadArticleImages } = await import('../publish');
    vi.stubGlobal('fetch', vi.fn().mockImplementation((_url, options) => {
      const { url } = JSON.parse(options.body);
      return Promise.resolve(new Response(JSON.stringify({ success: true, url: `https://mmbiz.qpic.cn/${url.endsWith('/a.png') ? 'short' : 'long'}` })));
    }));
    const result = await uploadArticleImages('<article><img src="https://example.com/a.png"><img src="https://example.com/a.png?size=2"></article>');
    expect(result.html).toContain('src="https://mmbiz.qpic.cn/short"');
    expect(result.html).toContain('src="https://mmbiz.qpic.cn/long"');
    expect(result.failures).toEqual([]);
  });
});
