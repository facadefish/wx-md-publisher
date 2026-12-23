import { useEffect, useRef, useState } from 'react';
import { getAllThemes, cssThemes, generateThemeCss } from '../lib/themes';
import { resolveThemeCss } from '../lib/themeCss';
import { renderMarkdown } from '../utils/markdown';
import { useEscape } from '../lib/useEscape';
import { Modal } from './Modal';

interface ThemeGalleryProps {
  currentId: string;
  onSelect: (id: string) => void;
  onClose: () => void;
}

const SAMPLE = `# 示例文章标题

## 小节标题

正文段落示例文字，**加粗**与 *斜体* 混排效果展示。

> 引用块样式示例文字内容

- 无序列表项示例
- 无序列表项示例

\`\`\`
const hello = 'world';
\`\`\`
`;

const ZOOM = 0.3;

export function ThemeGallery({ currentId, onSelect, onClose }: ThemeGalleryProps) {
  const [cssMap, setCssMap] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [retry, setRetry] = useState(0);
  useEscape(onClose);

  useEffect(() => {
    let live = true;
    Promise.allSettled(cssThemes.map((t) => resolveThemeCss(t.id)))
      .then((results) => {
        if (!live) return;
        const loaded: Record<string, string> = {};
        const failed: Record<string, string> = {};
        results.forEach((result, index) => {
          const id = cssThemes[index].id;
          if (result.status === 'fulfilled') loaded[id] = result.value;
          else failed[id] = result.reason instanceof Error ? result.reason.message : String(result.reason);
        });
        setCssMap(loaded);
        setErrors(failed);
      });
    return () => { live = false; };
  }, [retry]);

  const items = [
    ...getAllThemes().map((t) => ({
      id: t.id,
      name: t.name,
      tag: t.isCustom ? '自定义' : undefined,
      css: generateThemeCss(t),
      error: undefined as string | undefined,
    })),
    ...cssThemes.map((t) => ({
      id: t.id,
      name: t.name,
      tag: t.source,
      css: cssMap[t.id],
      error: errors[t.id],
    })),
  ];

  const activate = (id: string, css?: string, error?: string) => {
    if (error) {
      setRetry((value) => value + 1);
      return;
    }
    if (!css) return;
    onSelect(id);
    onClose();
  };

  return (
    <Modal title="主题预览" onClose={onClose} wide>
      <div className="form-hint" style={{ marginBottom: 14 }}>点击缩略图应用对应主题；失败卡片可点击重试</div>
      <div className="gallery-grid">
        {items.map((t) => (
          <div
            key={t.id}
            className={`gallery-card ${t.id === currentId ? 'active' : ''} ${t.css ? '' : 'loading'}`}
            onClick={() => activate(t.id, t.css, t.error)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                activate(t.id, t.css, t.error);
              }
            }}
            role="button"
            tabIndex={0}
            aria-current={t.id === currentId ? 'true' : undefined}
            aria-disabled={!t.css && !t.error}
            aria-label={`${t.name}${t.error ? `，加载失败：${t.error}，按回车重试` : ''}`}
            title={t.error || (t.css ? `应用主题「${t.name}」` : '加载中...')}
          >
            {t.css ? (
              <LazyThumb css={t.css} name={t.name} />
            ) : (
              <div className={`gallery-loading${t.error ? ' status-msg error' : ''}`}>
                {t.error ? '加载失败，点击重试' : '加载中…'}
              </div>
            )}
            <div className="gallery-name">
              {t.name}
              {t.tag && <span className="cred-badge" style={{ marginLeft: 6 }}>{t.tag}</span>}
            </div>
          </div>
        ))}
      </div>
      <div className="modal-actions">
        <button className="btn btn-secondary" onClick={onClose}>关闭</button>
      </div>
    </Modal>
  );
}

function LazyThumb({ css, name }: { css: string; name: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = containerRef.current;
    if (!element || visible) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setVisible(true);
        observer.disconnect();
      }
    }, { rootMargin: '200px' });
    observer.observe(element);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <div ref={containerRef}>
      {visible ? <Thumb css={css} name={name} /> : <div className="gallery-loading">进入视口后生成预览</div>}
    </div>
  );
}

function Thumb({ css, name }: { css: string; name: string }) {
  const html = renderMarkdown(SAMPLE, css).html;
  const srcdoc = `<!DOCTYPE html><html><head><meta charset="UTF-8"></head><body style="margin:0;zoom:${ZOOM};background:#fff;">${html}</body></html>`;
  return (
    <iframe
      className="gallery-thumb"
      srcDoc={srcdoc}
      width={Math.round(240 / ZOOM)}
      height={Math.round(300 / ZOOM)}
      style={{ width: '100%', height: 180, border: 'none', pointerEvents: 'none' }}
      sandbox=""
      title={name}
      loading="lazy"
    />
  );
}
