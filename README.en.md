<h1 align="center">wx-md-publisher · WeChat Markdown Publisher</h1>

<p align="center"><strong>Write Markdown on the left; see exactly what your WeChat article will look like on the right.</strong><br/>
A local-first typesetting and publishing workbench — no login, no cloud, and your AppSecret never leaves your machine.</p>

<p align="center">
  <a href="README.md">中文</a> ·
  <a href="https://github.com/facadefish/wx-md-publisher/releases/latest">Download</a> ·
  <a href="#faq">FAQ</a>
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-2f6f4e?style=flat-square"></a>
  <a href="#platform"><img alt="Platform" src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-4b5563?style=flat-square"></a>
  <a href="#themes"><img alt="Themes" src="https://img.shields.io/badge/themes-22-c0392b?style=flat-square"></a>
  <a href="#security"><img alt="Local-first" src="https://img.shields.io/badge/local--first-data%20stays%20on%20device-0f766e?style=flat-square"></a>
  <a href="#faq"><img alt="No login" src="https://img.shields.io/badge/login-not%20required-6b7280?style=flat-square"></a>
  <a href="https://github.com/facadefish/wx-md-publisher/releases/latest"><img alt="Release" src="https://img.shields.io/github/v/release/facadefish/wx-md-publisher?style=flat-square&label=release&color=2f6f4e"></a>
</p>

[![Product film](docs/assets/cover.png)](docs/assets/demo.mp4)

> Click the cover for the 47-second product demo ([demo.mp4](docs/assets/demo.mp4)).

![Workspace](docs/assets/demo.gif)

<a id="toc"></a>
## Contents

| Understand it | Use it | Go deeper |
|---|---|---|
| [Why this tool](#why) | [Quick start](#quickstart) | [The 22 themes](#themes) |
| [See it in action](#showcase) | [Usage](#usage) | [Relationship to doocs/md and WeMD](#vs) |
| [Cross-platform](#platform) | [FAQ](#faq) | [Why pasted content matches the preview](#pipeline) |
| [Security design](#security) | [Environment variables](#env) | [Development](#dev) |

<a id="why"></a>
## Why this tool

- **WYSIWYG paste**: copied content runs through a WeChat adaptation pipeline (CSS inlining + pseudo-element materialization + CSS variable resolution + WeChat-specific fixes), so the article you paste into the WeChat editor **matches the preview**
- **22 themes**: a full port of the WeMD / doocs/md open-source themes plus parametric custom themes; code highlighting, GFM alerts, tables and images are preserved
- **Zero setup**: Windows users download a portable bundle, unzip and double-click — **no Node.js installation required**
- **Secrets stay local**: the AppSecret is written to a local file only; the UI always shows just the last four characters
- **Official publishing API**: publishing always creates a new draft — it never overwrites an existing one

<a id="showcase"></a>
## See it in action

| Workspace | Theme editor |
|---|---|
| ![Workspace](docs/screenshots/xiaohongshu/16x9/01-工作台全景.png) | ![Theme editor](docs/screenshots/xiaohongshu/16x9/03-自定义主题面板.png) |

| Editorial Notes | Eastern Letterpaper |
|---|---|
| ![Editorial Notes](docs/screenshots/xiaohongshu/4x5/01-排版效果-编辑部手记.png) | ![Eastern Letterpaper](docs/screenshots/xiaohongshu/4x5/03-排版效果-东方笺谱.png) |

See [docs/screenshots](docs/screenshots/) for more theme previews.

<a id="themes"></a>
## The 22 themes

Twenty-two themes in total: 2 built-in parametric themes, 17 ported from [WeMD](https://github.com/tenngoxars/WeMD), and 3 ported from [doocs/md](https://github.com/doocs/md). Theme CSS and its manifest are generated from `themes-src/` by `scripts/build-themes.mjs` and loaded on demand from `public/themes/`; shared base styles are stored separately to avoid duplication.

| Theme | Source | Preview |
|---|---|---|
| 默认 (Default) | built-in (parametric) | In-app theme gallery |
| 苍河 (Canghe) | built-in (parametric) | In-app theme gallery |
| 默认主题 (Default theme) | WeMD | In-app theme gallery |
| 数据蓝图 (Data Blueprint) | WeMD | In-app theme gallery |
| 东方笺谱 (Eastern Letterpaper) | WeMD | [screenshot](docs/screenshots/xiaohongshu/4x5/03-排版效果-东方笺谱.png) |
| 清晰指南 (Clear Guide) | WeMD | In-app theme gallery |
| 留白画册 (Whitespace Gallery) | WeMD | In-app theme gallery |
| 学术论文 (Academic Paper) | WeMD | In-app theme gallery |
| 极光玻璃 (Aurora Glass) | WeMD | In-app theme gallery |
| 包豪斯 (Bauhaus) | WeMD | [screenshot](docs/screenshots/xiaohongshu/4x5/05-排版效果-包豪斯.png) |
| 赛博朋克 (Cyberpunk Neon) | WeMD | In-app theme gallery |
| 知识库 (Knowledge Base) | WeMD | In-app theme gallery |
| 黑金奢华 (Luxury Gold) | WeMD | [screenshot](docs/screenshots/xiaohongshu/4x5/04-排版效果-黑金奢华.png) |
| 莫兰迪森林 (Morandi Forest) | WeMD | In-app theme gallery |
| 编辑部手记 (Modern Editorial) | WeMD | [screenshot](docs/screenshots/xiaohongshu/4x5/01-排版效果-编辑部手记.png) |
| 新粗野主义 (Neo-Brutalism) | WeMD | In-app theme gallery |
| 购物小票 (Receipt) | WeMD | In-app theme gallery |
| 落日胶片 (Sunset Film) | WeMD | In-app theme gallery |
| 主题模板 (Theme Template) | WeMD | A starting point for custom themes |
| 经典 (Classic) | doocs/md | In-app theme gallery |
| 优雅 (Grace) | doocs/md | In-app theme gallery |
| 简洁 (Simple) | doocs/md | In-app theme gallery |

> "Theme Template" is a base you can fork in the theme editor; every other theme is ready to use.

<a id="vs"></a>
## Relationship to doocs/md and WeMD

- [WeMD](https://github.com/tenngoxars/WeMD) (MIT) is the source of 17 theme styles. This project translates theme sources with `scripts/build-themes.mjs`; individual themes and shared base CSS load on demand rather than being bundled into the JS.
- [doocs/md](https://github.com/doocs/md) (MIT) provides 3 theme styles and the reference implementation for the WeChat export pipeline — the reference path `apps/web/src/services/export/clipboard.ts` is cited in the header of `src/utils/inlineStyles.ts`.
- What this project adds on top is the **local workbench and publishing path**: a server bound to `127.0.0.1`, AppSecret stored locally and masked in the UI, one-click draft publishing (article images auto-uploaded to WeChat's CDN), a visual theme editor, a snippet library, and a portable bundle that ships its own Node runtime.
- This project is **not affiliated** with either upstream project. Theme styles follow their MIT licenses; attribution is in [Acknowledgements](#thanks).

<a id="pipeline"></a>
## Why pasted content matches the preview

WeChat sanitizes pasted HTML: `<style>` tags are stripped and class-based styles stop working. That is why "Copy HTML" does not copy the preview text — it re-processes the whole article (`src/utils/inlineStyles.ts`):

1. **Inline theme CSS**: merge rules into each element's `style` attribute in document order, preserving "later wins".
2. **Materialize pseudo-elements**: WeChat does not support `::before/::after`, so decorative pseudo-elements become real `<span>` elements.
3. **Resolve CSS variables**: custom properties are expanded to literal values up front.
4. **WeChat-specific fixes**: `top` positioning becomes `transform: translateY()`; image `width/height` attributes become inline styles; nested lists are flattened; zero-height boundary nodes protect the first and last block elements.

```mermaid
flowchart LR
  A[Markdown + theme] --> B[Render preview HTML]
  B --> C[Collect theme CSS rules]
  C --> D[Inline into style]
  D --> E[Materialize pseudo-elements]
  E --> F[Resolve CSS variables]
  F --> G[WeChat-specific fixes]
  G --> H[Copy HTML / publish draft]
```

The boundaries: `@media` rules are not exported (the target is always light), and state pseudo-classes such as `:hover` cannot be inlined statically. Different WeChat clients may still render small differences — "match" here means the exported HTML matches the preview's styling. Processing runs inside a hidden iframe with `sandbox="allow-same-origin"` and no script permission.

<a id="quickstart"></a>
## Quick start

### Option 1: Portable bundle (recommended, no environment needed)

| Platform | Bundle | How to start |
|---|---|---|
| Windows | `wx-md-publisher-*-win-x64.zip` | Unzip, double-click **启动工作台.bat** |
| macOS (Apple Silicon) | `*-darwin-arm64.tar.gz` | Unzip, double-click **start.command** |
| Linux | `*-linux-x64.tar.gz` | Unzip, run `./start.sh` |

> No prebuilt bundle for Intel Macs (GitHub retired Intel macOS runners). Build one yourself with `node scripts/package.mjs darwin-x64` on any machine.

Download the bundle for your platform from [Releases](https://github.com/facadefish/wx-md-publisher/releases/latest). The workbench opens in your browser automatically; close the console window to stop the server. The bundle **ships a Node.js runtime** — apart from a browser, there are no external dependencies.

> **Note**: extract to a writable location (Desktop, D:, …). Avoid `C:\Program Files` — saving credentials writes into the app folder.

> **macOS note**: if Gatekeeper blocks the first run, right-click `start.command` → "Open". Or run `xattr -dr com.apple.quarantine <extracted-dir>`.

### Option 2: From source (for developers)

Requires Node.js ≥ 18 (22 LTS recommended):

```bash
git clone https://github.com/facadefish/wx-md-publisher.git && cd wx-md-publisher
npm install        # or: pnpm install --ignore-scripts
npm start          # builds on first run, then starts directly
```

Open http://localhost:3000 (auto-increments if the port is taken).

<a id="usage"></a>
## Usage

### 1. Configure credentials (publishing only — copy-paste needs none)

1. Top bar → "🔑 凭据" → "新增账号": enter your official account **AppID** and **AppSecret**
2. Secrets are saved to `server/config.json` on this machine only; multiple accounts supported; the UI shows only the last 4 characters

> Find AppID / AppSecret at [mp.weixin.qq.com](https://mp.weixin.qq.com) → 设置与开发 → 基本配置 → 开发者密码.

### 2. Whitelist your IP (publishing only)

In the mp backend (基本配置 → IP 白名单), add your machine's public IP. Home broadband IPs change — after reconnecting, click "测试连接" in the Publish dialog: if it fails with the whitelist error, the dialog **shows your current public IP** with a one-click copy button.

### 3. Write & typeset

- Write Markdown on the left, live preview on the right; paste screenshots with **Ctrl+V**
- Switch between **22 themes** in the top bar; "🎨 主题" opens a thumbnail gallery; "✎ 编辑主题" fine-tunes spacing, colors and code style — save as your own theme
- Status bar shows word count and estimated reading time; 🌙 toggles dark writing mode

### 4. Export or publish

- **导出 MD (Export MD)**: download the current article's Markdown source; the storage-failure warning also exports all articles
- **下载 HTML / 复制 HTML**: download the themed HTML, or copy it into the mp editor with styles matching the preview
- **发布 (Publish)**: fill in title/author/digest + pick a cover → the draft appears in the mp backend drafts box; article images are auto-uploaded to WeChat's CDN

<a id="faq"></a>
## FAQ

**Styles are lost after pasting into WeChat?**
Use the top-bar "复制 HTML" button (not selecting text in the preview). It inlines all styles into the HTML.

**Test connection fails with 40164?**
Your public IP is not whitelisted. The error box shows your current IP — copy it into the mp backend whitelist.

**Cover image error when publishing?**
WeChat enforces a size limit on cover material. Use a smaller JPG (< 1MB recommended).

**How do I back up my articles?**
Use "导出 MD" in the top bar for the current article. If localStorage is full or unwritable, a persistent warning offers current-article and all-article Markdown exports.

**"Directory not writable" when saving credentials?**
The app folder lacks write permission. Move it to a normal location (e.g. Desktop) and restart. The portable bundle cannot run from `C:\Program Files`.

<a id="env"></a>
## Environment variables

| Variable | Default | Description |
|---|---|---|
| `PORT` | `3000` | Server port (auto-increments when busy) |
| `WXMD_NO_OPEN` | — | Set to `1` to skip auto-opening the browser |
| `WXMD_CONFIG_PATH` | `server/config.json` | Path of the credentials file |

<a id="platform"></a>
## Cross-platform support

| | Windows | macOS | Linux |
|---|---|---|---|
| Portable bundle | ✅ x64 | ✅ arm64 | ✅ x64 |
| From source | ✅ | ✅ | ✅ |
| CI tested | ✅ | ✅ | ✅ |

<a id="dev"></a>
## Development

```bash
npm install                  # or: pnpm install --ignore-scripts
npm run build                # type check + build to public/
npm test                     # unit tests (vitest)
npm run smoke                # end-to-end server smoke tests (isolated port & config)
node scripts/build-themes.mjs   # regenerate theme CSS from themes-src/
node scripts/package.mjs win-x64  # build a portable bundle (defaults to current platform)
```

<a id="security"></a>
## Security design

- Binds `127.0.0.1` only; write endpoints validate Origin/Referer to block cross-site requests
- AppSecret stays on disk and APIs return masked values only; `server/config.json` is gitignored
- Markdown rendering blocks `javascript:` and other dangerous link protocols; highlighter output is fully escaped
- The export pipeline runs inside a sandboxed iframe without script permission
- No telemetry, no cloud calls (except WeChat APIs and the public-IP lookup used for the whitelist hint)

<a id="thanks"></a>
## Acknowledgements

- [WeMD](https://github.com/tenngoxars/WeMD) (MIT) — source of 17 themes
- [doocs/md](https://github.com/doocs/md) (MIT) — source of 3 themes and the reference for the WeChat export pipeline
- [highlight.js](https://github.com/highlightjs/highlight.js) (BSD-3-Clause) — code syntax highlighting

<a id="license"></a>
## License

[MIT](LICENSE)