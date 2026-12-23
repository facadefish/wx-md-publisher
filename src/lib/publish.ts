import { extractImages, isDataUrl } from '../utils/markdown';

export interface ImageUploadFailure {
  src: string;
  error: string;
}

export async function uploadArticleImages(html: string): Promise<{
  html: string;
  failures: ImageUploadFailure[];
}> {
  const replacements = new Map<string, string>();
  const failures: ImageUploadFailure[] = [];
  for (const src of [...new Set(extractImages(html))]) {
    if (src.includes('qpic.cn')) continue;
    try {
      const payload = isDataUrl(src) ? { dataUrl: src } : { url: src };
      const res = await fetch('/api/wechat/upload-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json() as { success?: boolean; url?: string; error?: string };
      if (!data.success || !data.url) throw new Error(data.error || `图片上传失败 (${res.status})`);
      replacements.set(src, data.url);
    } catch (err) {
      failures.push({ src, error: err instanceof Error ? err.message : String(err) });
    }
  }

  const template = document.createElement('template');
  template.innerHTML = html;
  template.content.querySelectorAll('img').forEach((img) => {
    const src = img.getAttribute('src') || '';
    const replacement = replacements.get(src);
    if (replacement) img.setAttribute('src', replacement);
  });
  return { html: template.innerHTML, failures };
}
