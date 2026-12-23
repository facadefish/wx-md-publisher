// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Modal } from '../Modal';
import { useEscape } from '../../lib/useEscape';

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe('Modal 可访问性', () => {
  it('提供 dialog 语义、初始焦点、焦点圈闭与关闭回焦', () => {
    const opener = document.createElement('button');
    document.body.appendChild(opener);
    opener.focus();
    act(() => {
      root.render(<Modal title="测试弹窗" onClose={() => {}}><input aria-label="标题" /><button>完成</button></Modal>);
    });
    const dialog = container.querySelector('[role="dialog"]');
    expect(dialog?.getAttribute('aria-modal')).toBe('true');
    expect(document.activeElement?.getAttribute('aria-label')).toBe('标题');

    const finish = Array.from(container.querySelectorAll('button')).find((button) => button.textContent === '完成')!;
    finish.focus();
    finish.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    expect(document.activeElement?.getAttribute('aria-label')).toBe('标题');

    act(() => root.unmount());
    expect(document.activeElement).toBe(opener);
    opener.remove();
    root = createRoot(container);
  });
});

describe('useEscape', () => {
  it('输入法组合期间 ESC 不关闭弹窗', () => {
    const onClose = vi.fn();
    function Harness() {
      useEscape(onClose);
      return <div>内容</div>;
    }
    act(() => root.render(<Harness />));
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', isComposing: true }));
    expect(onClose).not.toHaveBeenCalled();
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
