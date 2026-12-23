import { builtinThemes, cssThemes, generateThemeCss, isCssTheme, loadCustomThemes } from './themes';

const cache = new Map<string, Promise<string>>();
const fileCache = new Map<string, Promise<string>>();

function loadCssFile(id: string): Promise<string> {
  if (!fileCache.has(id)) {
    const request = fetch(`/themes/${encodeURIComponent(id)}.css`)
      .then(async (r) => {
        const contentType = r.headers.get('content-type') || '';
        if (!r.ok || !contentType.includes('text/css')) throw new Error(`主题样式加载失败: ${id}`);
        const css = await r.text();
        if (/^\s*</.test(css)) throw new Error(`主题样式加载失败: ${id}`);
        return css;
      })
      .catch((err) => {
        fileCache.delete(id);
        throw err;
      });
    fileCache.set(id, request);
  }
  return fileCache.get(id)!;
}

/**
 * 解析主题 CSS：
 * - 参数主题（内置 + 自定义）本地同步生成
 * - 完整 CSS 主题按需加载共享基础样式与主题样式，并缓存成功结果
 */
export function resolveThemeCss(id: string): Promise<string> {
  const param = loadCustomThemes().find((t) => t.id === id)
    ?? builtinThemes.find((t) => t.id === id);
  if (param) return Promise.resolve(generateThemeCss(param));
  if (!isCssTheme(id)) return Promise.reject(new Error(`未知主题: ${id}`));
  if (!cache.has(id)) {
    const source = cssThemes.find((theme) => theme.id === id)!.source;
    const baseId = source === 'WeMD' ? '_wemd-base' : '_doocs-base';
    const request = Promise.all([loadCssFile(baseId), loadCssFile(id)])
      .then(([base, theme]) => `${base}\n${theme}`)
      .catch((err) => {
        cache.delete(id);
        throw err;
      });
    cache.set(id, request);
  }
  return cache.get(id)!;
}
