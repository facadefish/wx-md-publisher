// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { createSnippet, deleteSnippet, listSnippets, updateSnippet } from '../snippets';

describe('snippets', () => {
  beforeEach(() => localStorage.clear());

  it('新增、更新、删除并持久化片段', () => {
    const snippet = createSnippet(' 开头 ', '你好');
    expect(listSnippets()[0]).toMatchObject({ name: '开头', content: '你好' });
    updateSnippet(snippet.id, '', '更新后');
    expect(listSnippets()[0].content).toBe('更新后');
    expect(listSnippets()[0].name).toBe('开头');
    deleteSnippet(snippet.id);
    expect(listSnippets()).toEqual([]);
  });

  it('损坏的存储数据回退为空列表', () => {
    localStorage.setItem('wx-md-snippets-v1', '{broken');
    expect(listSnippets()).toEqual([]);
  });
});
