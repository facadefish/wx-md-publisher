/**
 * 开源主题翻译脚本：themes-src/ → public/themes/
 *
 * - WeMD (github.com/tenngoxars/WeMD, MIT)：根选择器 #wemd → .wx-article
 * - doocs/md (github.com/doocs/md, MIT)：裸元素选择器加 .wx-article 前缀，
 *   #output / section 替换为 .wx-article，并注入其 CSS 变量的默认值
 *
 * 用法：node scripts/build-themes.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const SRC = path.join(root, 'themes-src');
const OUT = path.join(root, 'static', 'themes');

// doocs/md 默认样式配置（packages/shared/src/configs/style.ts + cssVariables.ts）
const DOCS_VARS = `.wx-article{--md-primary-color:#0F4C81;--md-font-family:-apple-system-font,BlinkMacSystemFont,"Helvetica Neue","PingFang SC","Hiragino Sans GB","Microsoft YaHei UI","Microsoft YaHei",Arial,sans-serif;--md-font-size:16px;--md-line-height:1.75;--md-block-spacing:1;--md-link-color:#576b95;--foreground:0 0% 3.9%;--blockquote-background:#f7f7f7;}`;

// WeMD 内置主题（对应 packages/core/src/themes/ + apps/web/src/store/themes/builtInThemes.ts）
const WEMD_THEMES = [
  ['wemd-default', '默认主题', 'custom-default', 'code-github'],
  ['wemd-data-blueprint', '数据蓝图', 'data-blueprint', 'code-github-dark'],
  ['wemd-eastern-notes', '东方笺谱', 'eastern-notes', 'code-github-dark'],
  ['wemd-clear-guide', '清晰指南', 'clear-guide', 'code-github-dark'],
  ['wemd-whitespace-gallery', '留白画册', 'whitespace-gallery', 'code-github-dark'],
  ['wemd-academic-paper', '学术论文', 'academic-paper', 'code-github'],
  ['wemd-aurora-glass', '极光玻璃', 'aurora-glass', 'code-github'],
  ['wemd-bauhaus', '包豪斯', 'bauhaus', 'code-github'],
  ['wemd-cyberpunk-neon', '赛博朋克', 'cyberpunk-neon', 'code-github'],
  ['wemd-knowledge-base', '知识库', 'knowledge-base', 'code-github'],
  ['wemd-luxury-gold', '黑金奢华', 'luxury-gold', 'code-github'],
  ['wemd-morandi-forest', '莫兰迪森林', 'morandi-forest', 'code-github'],
  ['wemd-modern-editorial', '编辑部手记', 'modern-editorial', 'code-github-dark'],
  ['wemd-neo-brutalism', '新粗野主义', 'neo-brutalism', 'code-github'],
  ['wemd-receipt', '购物小票', 'receipt', 'code-github'],
  ['wemd-sunset-film', '落日胶片', 'sunset-film', 'code-github'],
  ['wemd-template', '主题模板', 'template', 'code-github'],
];

const DOCS_THEMES = [
  ['doocs-default', '经典', 'default'],
  ['doocs-grace', '优雅', 'grace'],
  ['doocs-simple', '简洁', 'simple'],
];

function extractTemplate(file) {
  const raw = fs.readFileSync(file, 'utf-8');
  const ticks = [...raw.matchAll(/`/g)].map((match) => match.index);
  if (ticks.length !== 2) throw new Error(`主题源必须且只能包含两个反引号: ${file}（实际 ${ticks.length}）`);
  const css = raw.slice(ticks[0] + 1, ticks[1]);
  if (!css.trim()) throw new Error(`主题模板为空: ${file}`);
  return css;
}

/** doocs CSS 作用域处理：裸选择器加前缀，#output/section 替换为 .wx-article */
function scopeSelector(sel) {
  sel = sel.trim();
  if (!sel || sel.startsWith(':root')) return sel === ':root' ? '.wx-article' : sel;
  sel = sel.replace(/^#output\b/, '.wx-article').replace(/^section\b/, '.wx-article');
  if (sel.startsWith('.wx-article')) return sel;
  return `.wx-article ${sel}`;
}

function matchingBrace(css, open) {
  let depth = 1;
  let quote = '';
  let escaped = false;
  for (let i = open + 1; i < css.length; i += 1) {
    const char = css[i];
    if (escaped) { escaped = false; continue; }
    if (char === '\\') { escaped = true; continue; }
    if (quote) {
      if (char === quote) quote = '';
      continue;
    }
    if (char === '"' || char === "'") { quote = char; continue; }
    if (char === '{') depth += 1;
    else if (char === '}') depth -= 1;
    if (depth === 0) return i;
  }
  throw new Error('CSS 括号不完整');
}

function scopeCss(css) {
  const noComments = css.replace(/\/\*[\s\S]*?\*\//g, '');
  let out = '';
  let rest = noComments;
  while (rest.length) {
    const brace = rest.indexOf('{');
    if (brace === -1) { out += rest; break; }
    const selector = rest.slice(0, brace).trim();
    const end = matchingBrace(rest, brace);
    const body = rest.slice(brace + 1, end);
    rest = rest.slice(end + 1);
    if (!selector) continue;
    if (selector.startsWith('@')) {
      const inner = selector.startsWith('@media') || selector.startsWith('@supports')
        ? scopeCss(body)
        : body;
      out += `${selector}{${inner}}`;
    } else {
      out += `${selector.split(',').map(scopeSelector).join(',')}{${body}}`;
    }
  }
  return out;
}

function validateCss(css, id) {
  if (!css.trim() || !css.includes('.wx-article')) throw new Error(`${id}: 产物为空或缺少 .wx-article`);
  if (/#wemd\b|#output\b/.test(css)) throw new Error(`${id}: 产物含未转换的源选择器`);
  let offset = 0;
  while (true) {
    const open = css.indexOf('{', offset);
    const close = css.indexOf('}', offset);
    if (close !== -1 && (open === -1 || close < open)) throw new Error(`${id}: 多余的闭括号`);
    if (open === -1) break;
    offset = matchingBrace(css, open) + 1;
  }
}

function writeTheme(id, source, css) {
  validateCss(css, id);
  fs.writeFileSync(path.join(OUT, `${id}.css`), header(source) + css, 'utf-8');
}

const header = (src) => `/* 来源: ${src} · MIT License · 由 scripts/build-themes.mjs 自动生成, 请勿手改 */\n`;

const outRelative = path.relative(root, OUT);
if (!outRelative || outRelative.startsWith('..') || path.isAbsolute(outRelative)) {
  throw new Error(`拒绝清理项目目录之外的主题输出路径: ${OUT}`);
}
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const basic = extractTemplate(path.join(SRC, 'wemd', 'basic.ts')).replaceAll('#wemd', '.wx-article');
writeTheme('_wemd-base', 'WeMD (github.com/tenngoxars/WeMD)', basic);
const themeCss = (file) => file === 'modern-editorial'
  ? ['modern-editorial-foundation', 'modern-editorial-content', 'modern-editorial-components']
      .map((f) => extractTemplate(path.join(SRC, 'wemd', `${f}.ts`))).join('\n')
  : extractTemplate(path.join(SRC, 'wemd', `${file}.ts`));
for (const [id, , themeFile, codeFile] of WEMD_THEMES) {
  const css = [themeCss(themeFile), extractTemplate(path.join(SRC, 'wemd', `${codeFile}.ts`))]
    .join('\n')
    .replaceAll('#wemd', '.wx-article');
  writeTheme(id, 'WeMD (github.com/tenngoxars/WeMD)', css);
}

const base = fs.readFileSync(path.join(SRC, 'doocs', 'base.css'), 'utf-8');
writeTheme('_doocs-base', 'doocs/md (github.com/doocs/md)', DOCS_VARS + '\n' + scopeCss(base));
for (const [id, , themeFile] of DOCS_THEMES) {
  const theme = fs.readFileSync(path.join(SRC, 'doocs', `${themeFile}.css`), 'utf-8');
  writeTheme(id, 'doocs/md (github.com/doocs/md)', scopeCss(theme));
}

const manifest = [
  ...WEMD_THEMES.map(([id, name]) => ({ id, name, source: 'WeMD' })),
  ...DOCS_THEMES.map(([id, name]) => ({ id, name, source: 'doocs/md' })),
];
fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf-8');
const cssFiles = fs.readdirSync(OUT).filter((file) => file.endsWith('.css'));
const expectedCount = WEMD_THEMES.length + DOCS_THEMES.length + 2;
if (cssFiles.length !== expectedCount) throw new Error(`主题数量不符：期望 ${expectedCount}，实际 ${cssFiles.length}`);
console.log(`生成 ${manifest.length} 个主题、2 个共享基础样式与 manifest.json:`);
for (const f of cssFiles) {
  const kb = (fs.statSync(path.join(OUT, f)).size / 1024).toFixed(1);
  console.log(`  ${f}  ${kb}KB`);
}
