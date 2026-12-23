// @vitest-environment jsdom
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';

const KEY = 'wx-md-docs-v1';

describe('docs 持久化与多标签同步', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.resetModules();
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('配额写入失败时通知 UI，不能静默丢稿', async () => {
    const onError = vi.fn();
    window.addEventListener('wx-md-docs-storage-error', onError);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('quota exceeded', 'QuotaExceededError');
    });
    const docs = await import('../docs');
    docs.createDoc('# 未保存');
    await vi.advanceTimersByTimeAsync(400);
    expect(onError).toHaveBeenCalledTimes(1);
    window.removeEventListener('wx-md-docs-storage-error', onError);
  });

  it('成功落盘后发出 saved 事件供编辑器清除脏状态', async () => {
    const onSaved = vi.fn();
    window.addEventListener('wx-md-docs-saved', onSaved);
    const docs = await import('../docs');
    docs.createDoc('# 已保存');
    await vi.advanceTimersByTimeAsync(400);
    expect(onSaved).toHaveBeenCalledTimes(1);
    window.removeEventListener('wx-md-docs-saved', onSaved);
  });

  it('干净缓存 reloadDocs 不重写，避免标签页互相触发 storage 事件', async () => {
    const docs = await import('../docs');
    docs.createDoc('# 已保存');
    await vi.advanceTimersByTimeAsync(400);
    const writes = vi.spyOn(Storage.prototype, 'setItem');
    const onSaved = vi.fn();
    window.addEventListener('wx-md-docs-saved', onSaved);

    docs.reloadDocs();
    await vi.advanceTimersByTimeAsync(400);

    expect(writes).not.toHaveBeenCalled();
    expect(onSaved).not.toHaveBeenCalled();
    window.removeEventListener('wx-md-docs-saved', onSaved);
  });

  it('reloadDocs 先落盘，pending 编辑不会被远端缓存冲掉', async () => {
    const docs = await import('../docs');
    const doc = docs.createDoc('# 旧内容');
    await vi.advanceTimersByTimeAsync(400);
    docs.updateDoc(doc.id, '# 本页未落盘的新内容');
    localStorage.setItem(KEY, JSON.stringify([{ ...doc, content: '# 另一标签页的内容' }]));

    docs.reloadDocs();
    await vi.advanceTimersByTimeAsync(400);

    expect(docs.getDoc(doc.id)?.content).toBe('# 本页未落盘的新内容');
    expect(localStorage.getItem(KEY)).toContain('本页未落盘的新内容');
  });
});
