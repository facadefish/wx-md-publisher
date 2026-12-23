export async function copyHtmlToClipboard(html: string): Promise<void> {
  const blob = new Blob([html], { type: 'text/html' });
  const textBlob = new Blob([html.replace(/<[^>]+>/g, '')], { type: 'text/plain' });

  const item = new ClipboardItem({
    'text/html': blob,
    'text/plain': textBlob,
  });

  await navigator.clipboard.write([item]);
}

function downloadTextFile(content: string, filename: string, type: string): void {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function downloadHtmlFile(html: string, filename: string): void {
  downloadTextFile(html, filename, 'text/html;charset=utf-8');
}

export function downloadMarkdownFile(markdown: string, filename: string): void {
  downloadTextFile(markdown, filename, 'text/markdown;charset=utf-8');
}
