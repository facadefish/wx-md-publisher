<h1 align="center">wx-md-publisher · 公众号 Markdown 排版工作台</h1>

<p align="center"><strong>左边写 Markdown，右边就是你公众号里将看到的样子。</strong><br/>
本地优先的排版与发布工作台：没有登录、没有云端，AppSecret 只留在你自己的电脑上。</p>

<p align="center">
  <a href="README.en.md">English</a> ·
  <a href="https://github.com/facadefish/wx-md-publisher/releases/latest">下载便携包</a> ·
  <a href="#faq">常见问题</a>
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-2f6f4e?style=flat-square"></a>
  <a href="#platform"><img alt="Platform" src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-4b5563?style=flat-square"></a>
  <a href="#themes"><img alt="Themes" src="https://img.shields.io/badge/themes-22-c0392b?style=flat-square"></a>
  <a href="#security"><img alt="Local-first" src="https://img.shields.io/badge/local--first-data%20stays%20on%20device-0f766e?style=flat-square"></a>
  <a href="#faq"><img alt="No login" src="https://img.shields.io/badge/login-not%20required-6b7280?style=flat-square"></a>
  <a href="https://github.com/facadefish/wx-md-publisher/releases/latest"><img alt="Release" src="https://img.shields.io/github/v/release/facadefish/wx-md-publisher?style=flat-square&label=release&color=2f6f4e"></a>
</p>

[![产品片封面](docs/assets/cover.png)](docs/assets/demo.mp4)

> 点封面看 47 秒产品演示（[demo.mp4](docs/assets/demo.mp4)）。

![工作台演示](docs/assets/demo.gif)

<a id="toc"></a>
## 目录

| 了解它 | 用起来 | 深入看 |
|---|---|---|
| [为什么选择它](#why) | [快速开始](#quickstart) | [22 套主题一览](#themes) |
| [看一眼效果](#showcase) | [使用指南](#usage) | [与 doocs/md、WeMD 的关系](#vs) |
| [跨平台支持](#platform) | [常见问题](#faq) | [粘贴后为什么与预览一致](#pipeline) |
| [安全设计](#security) | [环境变量](#env) | [开发](#dev) |

<a id="why"></a>
## 为什么选择它

- **粘贴即所得**：复制内容经过微信适配管线（CSS 内联 + 伪元素实体化 + CSS 变量解析 + 微信特有修复），粘贴到公众号后台与预览**样式一致**
- **22 套主题**：WeMD / doocs/md 开源主题全量移植，外加参数化自定义主题；代码块语法高亮、GFM 警示块、表格、图片一律保留
- **零部署门槛**：Windows 用户下载便携包解压双击即用，**不需要安装 Node**
- **密钥不出本机**：AppSecret 只写本机文件，界面永远只显示后四位
- **发布走官方接口**：发布永远新增草稿，不做「覆盖已有草稿」——草稿箱里多一篇，比改错一篇安全

<a id="showcase"></a>
## 看一眼效果

| 工作台 | 自定义主题 |
|---|---|
| ![工作台](docs/screenshots/xiaohongshu/16x9/01-工作台全景.png) | ![自定义主题](docs/screenshots/xiaohongshu/16x9/03-自定义主题面板.png) |

| 编辑部手记 | 东方笺谱 |
|---|---|
| ![编辑部手记](docs/screenshots/xiaohongshu/4x5/01-排版效果-编辑部手记.png) | ![东方笺谱](docs/screenshots/xiaohongshu/4x5/03-排版效果-东方笺谱.png) |

更多主题效果见 [docs/screenshots](docs/screenshots/)。

<a id="themes"></a>
## 22 套主题一览

共 22 套：2 套内置参数化主题、17 套移植自 [WeMD](https://github.com/tenngoxars/WeMD)、3 套移植自 [doocs/md](https://github.com/doocs/md)。主题 CSS 与清单由 `scripts/build-themes.mjs` 从 `themes-src/` 生成，放在 `public/themes/` 按需加载；共同基础样式单独共享，避免每套主题重复携带。

| 主题 | 来源 | 预览 |
|---|---|---|
| 默认 | 内置（参数化） | 应用内主题面板 |
| 苍河 | 内置（参数化） | 应用内主题面板 |
| 默认主题 | WeMD | 应用内主题面板 |
| 数据蓝图 | WeMD | 应用内主题面板 |
| 东方笺谱 | WeMD | [截图](docs/screenshots/xiaohongshu/4x5/03-排版效果-东方笺谱.png) |
| 清晰指南 | WeMD | 应用内主题面板 |
| 留白画册 | WeMD | 应用内主题面板 |
| 学术论文 | WeMD | 应用内主题面板 |
| 极光玻璃 | WeMD | 应用内主题面板 |
| 包豪斯 | WeMD | [截图](docs/screenshots/xiaohongshu/4x5/05-排版效果-包豪斯.png) |
| 赛博朋克 | WeMD | 应用内主题面板 |
| 知识库 | WeMD | 应用内主题面板 |
| 黑金奢华 | WeMD | [截图](docs/screenshots/xiaohongshu/4x5/04-排版效果-黑金奢华.png) |
| 莫兰迪森林 | WeMD | 应用内主题面板 |
| 编辑部手记 | WeMD | [截图](docs/screenshots/xiaohongshu/4x5/01-排版效果-编辑部手记.png) |
| 新粗野主义 | WeMD | 应用内主题面板 |
| 购物小票 | WeMD | 应用内主题面板 |
| 落日胶片 | WeMD | 应用内主题面板 |
| 主题模板 | WeMD | 作为自定义主题的起点 |
| 经典 | doocs/md | 应用内主题面板 |
| 优雅 | doocs/md | 应用内主题面板 |
| 简洁 | doocs/md | 应用内主题面板 |

> 「主题模板」是一套供改写的基底，适合在「✎ 编辑主题」里存成自己的主题；其余主题都可直接套用。

<a id="vs"></a>
## 与 doocs/md、WeMD 的关系

- [WeMD](https://github.com/tenngoxars/WeMD)（MIT）是 17 套主题的样式来源。本项目用 `scripts/build-themes.mjs` 翻译主题源，运行时按需加载主题与共享基础 CSS，不打进 JS 包。
- [doocs/md](https://github.com/doocs/md)（MIT）提供 3 套主题样式，以及微信导出管线的实现参考——`src/utils/inlineStyles.ts` 的注释里标出了参考路径 `apps/web/src/services/export/clipboard.ts`。
- 本项目在此之上补的是**本地工作台与发布链路**：仅监听 `127.0.0.1` 的本地服务、AppSecret 本机保存与掩码显示、一键发布草稿（正文图片自动转存微信图床）、可视化主题编辑、片段库、便携包内置 Node 运行时。
- 与上述项目**没有隶属关系**；主题样式遵循上游 MIT 许可，出处写在[致谢](#thanks)。

<a id="pipeline"></a>
## 粘贴后为什么与预览一致

公众号会清洗粘贴进来的 HTML：`<style>` 会被剥掉，class 样式失效。所以「复制 HTML」不是复制预览区文字，而是把整篇文章重新加工一遍（`src/utils/inlineStyles.ts`）：

1. **主题 CSS 内联**：按文档顺序把规则合并进每个元素的 `style` 属性，保证「后者覆盖前者」。
2. **伪元素实体化**：微信不支持 `::before/::after`，把装饰性伪元素转成真实 `<span>`。
3. **CSS 变量就地解析**：自定义属性随 `style` 进入微信后行为不可控，先展开为字面值。
4. **微信特有修复**：`top` 定位改 `transform: translateY()`；图片 `width/height` 属性改内联样式；嵌套列表展平；首尾插入零高节点，避免微信吞并首尾块级元素。

```mermaid
flowchart LR
  A[Markdown + 主题] --> B[渲染预览 HTML]
  B --> C[收集主题 CSS 规则]
  C --> D[内联到 style]
  D --> E[伪元素实体化]
  E --> F[CSS 变量解析]
  F --> G[微信特有修复]
  G --> H[复制 HTML / 发布草稿]
```

边界要说清楚：`@media` 规则不随导出走（目标恒为浅色），`:hover` 等状态伪类无法静态内联；不同微信客户端仍可能有细微差异，这里说的「一致」指复制出的 HTML 与预览的样式一致。加工过程跑在 `sandbox="allow-same-origin"` 的隐藏 iframe 里，不授予脚本执行权限。

<a id="quickstart"></a>
## 快速开始

### 方式一：下载便携包（推荐，无需安装环境）

| 平台 | 包 | 用法 |
|---|---|---|
| Windows | `wx-md-publisher-*-win-x64.zip` | 解压，双击 **启动工作台.bat** |
| macOS（Apple 芯片） | `*-darwin-arm64.tar.gz` | 解压，双击 **start.command** |
| Linux | `*-linux-x64.tar.gz` | 解压，运行 `./start.sh` |

> Intel Mac 不提供预构建包（GitHub 已淘汰 Intel macOS 运行器），可在任意机器上 `node scripts/package.mjs darwin-x64` 自行打包。

在 [Releases](https://github.com/facadefish/wx-md-publisher/releases/latest) 下载对应平台的包。启动后浏览器自动打开工作台，关闭命令行窗口即停止服务。便携包**内置 Node.js 运行时**，除浏览器外无任何外部依赖。

> **注意**：请解压到可写目录（桌面、D 盘等）。不要放在 `C:\Program Files` 这类需要管理员权限的位置——保存凭据需要写入软件目录。

> **macOS 提示**：首次运行如被 Gatekeeper 拦截，右键 start.command →「打开」；或执行 `xattr -dr com.apple.quarantine 解压后的目录`。

### 方式二：源码运行（适合开发者）

需要 Node.js ≥ 18（推荐 22 LTS）：

```bash
git clone https://github.com/facadefish/wx-md-publisher.git && cd wx-md-publisher
npm install        # 或 pnpm install --ignore-scripts
npm start          # 首次自动构建，之后直接启动
```

打开 http://localhost:3000 （端口被占用时自动 +1）。

<a id="usage"></a>
## 使用指南

### 1. 配置公众号凭据（仅发布需要，复制排版不需要）

1. 顶栏「🔑 凭据」→「新增账号」，填公众号 **AppID** 和 **AppSecret**
2. 密钥保存在本机 `server/config.json`，可多账号切换，界面只显示后 4 位

> AppID / AppSecret 在 [公众号后台 → 设置与开发 → 基本配置 → 开发者密码](https://mp.weixin.qq.com) 获取。

### 2. 加 IP 白名单（仅发布需要）

公众号后台「基本配置 → IP 白名单」加入本机公网 IP。家用宽带 IP 会变，重连后：
在「发布 → 测试连接」里点一下，若报白名单错误，窗口会**自动显示当前公网 IP**，点「复制」粘贴到公众号后台即可。

### 3. 写作与排版

- 左侧写 Markdown，右侧实时预览；截图直接 **Ctrl+V** 粘贴图片
- 顶栏切换 **22 套主题**；「🎨 主题」开缩略图画廊；「✎ 编辑主题」可调字距/行距/配色并保存为自己的主题
- 片段库收纳常用结构；底部状态栏显示字数与预计阅读时长；🌙 切换深色写作模式

### 4. 导出或发布

- **导出 MD**：下载当前文章的 Markdown 源文件；存储写入失败时警示条还可一键导出全部文章
- **下载 HTML**：保存带当前主题的渲染结果；**复制 HTML**：粘贴进公众号编辑器，样式与预览一致
- **发布草稿**：填标题/作者/摘要 + 选封面 → 发布后到公众号后台「草稿箱」查看；正文图片自动转存微信图床

> 产品决策：发布**永远新增草稿**，不做「覆盖已有草稿」。草稿箱里多一篇，比改错一篇安全。

<a id="faq"></a>
## 常见问题

**Q：粘贴到公众号后样式丢失？**
A：请用顶栏「复制 HTML」按钮，不要直接复制预览区文字。该按钮会把样式内联进 HTML。

**Q：测试连接报 40164？**
A：本机公网 IP 未加入白名单。错误提示下方会自动显示当前 IP，复制后到公众号后台添加。

**Q：发布报封面相关错误？**
A：微信封面素材有大小限制，请换更小的 JPG（建议 < 1MB）。

**Q：如何备份文章？**
A：顶栏「导出 MD」下载当前文章源文件；存储已满或不可写时，页面会显示常驻警示，可从警示条导出当前或全部 Markdown。

**Q：保存凭据提示「目录不可写」？**
A：软件目录没有写入权限。把文件夹移到桌面等普通目录后重启即可。

<a id="env"></a>
## 环境变量

| 变量 | 默认 | 说明 |
|---|---|---|
| `PORT` | `3000` | 服务端口，占用时自动 +1 |
| `WXMD_NO_OPEN` | — | 设为 `1` 不自动打开浏览器（测试/服务化） |
| `WXMD_CONFIG_PATH` | `server/config.json` | 凭据文件路径 |

<a id="platform"></a>
## 跨平台支持

| | Windows | macOS | Linux |
|---|---|---|---|
| 便携包 | ✅ x64 | ✅ arm64 | ✅ x64 |
| 源码运行 | ✅ | ✅ | ✅ |
| CI 测试 | ✅ | ✅ | ✅ |

<a id="dev"></a>
## 开发

```bash
npm install                  # 或 pnpm install --ignore-scripts
npm run build                # 类型检查 + 构建到 public/
npm test                     # 单元测试（vitest）
npm run smoke                # 服务端到端冒烟（独立端口与临时配置，安全）
node scripts/build-themes.mjs   # 从 themes-src/ 重新生成主题 CSS
node scripts/package.mjs win-x64  # 打包便携包（当前平台默认）
```

<a id="security"></a>
## 安全设计

- 仅监听 `127.0.0.1`；写接口校验 Origin/Referer，阻断跨站请求
- AppSecret 仅存本机且 API 只返回掩码；`server/config.json` 在 .gitignore 中
- Markdown 渲染拦截 `javascript:` 等危险链接协议；代码高亮输出全转义
- 导出加工在无脚本权限的沙箱 iframe 中完成
- 无任何遥测与云端回传

<a id="thanks"></a>
## 致谢

- [WeMD](https://github.com/tenngoxars/WeMD)（MIT）— 17 套主题样式来源
- [doocs/md](https://github.com/doocs/md)（MIT）— 3 套主题与微信导出管线的实现参考
- [highlight.js](https://github.com/highlightjs/highlight.js)（BSD-3-Clause）— 代码语法高亮

<a id="license"></a>
## License

[MIT](LICENSE)