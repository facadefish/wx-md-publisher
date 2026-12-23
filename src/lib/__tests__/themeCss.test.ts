import { afterEach, describe, expect, it, vi } from 'vitest';
import { resolveThemeCss } from '../themeCss';

describe('resolveThemeCss', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('瞬时加载失败后清除缓存，下一次可以重试', async () => {
    const fetchMock = vi.fn()
      .mockRejectedValueOnce(new Error('temporary'))
      .mockImplementation(() => Promise.resolve(new Response('.wx-article{color:red}', { headers: { 'Content-Type': 'text/css' } })));
    vi.stubGlobal('fetch', fetchMock);

    await expect(resolveThemeCss('wemd-receipt')).rejects.toThrow('temporary');
    await expect(resolveThemeCss('wemd-receipt')).resolves.toContain('.wx-article');
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('拒绝把 SPA 回退的 HTML 当作 CSS 缓存', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('<!DOCTYPE html>', {
      status: 200,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    })));
    await expect(resolveThemeCss('doocs-grace')).rejects.toThrow('主题样式加载失败');
  });

  it('非注册主题直接失败，不构造任意资源请求', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    await expect(resolveThemeCss('../../server/index')).rejects.toThrow('未知主题');
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
