import { afterEach, describe, expect, it, vi } from 'vitest';
import { activateCredential, createCredential, deleteCredential, fetchCredentials, updateCredential } from '../credentials';

const state = { accounts: [{ id: 'a', name: '账号', appId: 'wx1', secretTail: 'cret' }], activeId: 'a' };

describe('credentials API', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('新增、更新、激活、删除走对应接口并识别业务错误', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ success: true })))
      .mockResolvedValueOnce(new Response(JSON.stringify(state)))
      .mockResolvedValueOnce(new Response(JSON.stringify({ success: false, error: '更新失败原因' })))
      .mockResolvedValueOnce(new Response(JSON.stringify({ success: true })))
      .mockResolvedValueOnce(new Response(JSON.stringify(state)))
      .mockResolvedValueOnce(new Response(JSON.stringify({ success: true })))
      .mockResolvedValueOnce(new Response(JSON.stringify(state)));
    vi.stubGlobal('fetch', fetchMock);

    await expect(createCredential({ name: '账号', appId: 'wx1', appSecret: 'secret' })).resolves.toEqual(state);
    await expect(updateCredential({ id: 'a', appSecret: '' })).rejects.toThrow('更新失败原因');
    await expect(activateCredential('a')).resolves.toEqual(state);
    await expect(deleteCredential('a')).resolves.toEqual(state);
    expect(fetchMock.mock.calls[0][0]).toBe('/api/credentials');
    expect(fetchMock.mock.calls[0][1]).toMatchObject({ method: 'POST' });
    expect(fetchMock.mock.calls[5][0]).toBe('/api/credentials/a');
  });

  it('HTTP 失败时读取凭据抛出明确错误', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 503 })));
    await expect(fetchCredentials()).rejects.toThrow('读取凭据失败');
  });
});
