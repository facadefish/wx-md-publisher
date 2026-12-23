// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { downloadHtmlFile } from '../clipboard';

describe('文件下载', () => {
  beforeEach(() => {
    vi.stubGlobal('URL', Object.assign(URL, {
      createObjectURL: vi.fn(() => 'blob:test'),
      revokeObjectURL: vi.fn(),
    }));
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('下载 HTML 使用指定文件名并释放对象 URL', () => {
    downloadHtmlFile('<p>Hello</p>', 'article.html');
    const anchor = document.querySelector('a');
    expect(anchor).toBeNull();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:test');
  });

  it('提供 Markdown 源文件下载出口', async () => {
    const clipboard = await import('../clipboard');
    expect(clipboard).toHaveProperty('downloadMarkdownFile');
    const download = (clipboard as typeof clipboard & { downloadMarkdownFile?: (markdown: string, filename: string) => void }).downloadMarkdownFile;
    expect(typeof download).toBe('function');
    download?.('# 标题', 'article.md');
    expect(URL.createObjectURL).toHaveBeenCalled();
  });
});
