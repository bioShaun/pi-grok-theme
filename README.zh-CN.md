# pi-grok-build ⚡

专为 [Pi Coding Agent](https://github.com/earendil-works/pi) 打造的终端原生工作区主题与 UI 扩展，视觉语言取自 xAI Grok Build。包含五款主题（作用于 Pi 核心配色层）、可选的 Header/Footer chrome 扩展，以及工作流交互规范。

[预览](#预览) • [安装](#安装) • [主题](#主题) • [配合模式](#配合模式pi-open-tui) • [命令](#命令) • [开发](#开发) • [English](README.md)

---

## 预览

| 主题 | Chrome | 内容（真实 Pi Markdown / 语法 / 工具 / Diff） |
|---|---|---|
| `grok-build-coding` | ![grok-build-coding chrome](docs/previews/grok-build-coding.svg) | ![grok-build-coding content](docs/previews/grok-build-coding-content.svg) |
| `grok-build` | ![grok-build chrome](docs/previews/grok-build.svg) | ![grok-build content](docs/previews/grok-build-content.svg) |
| `grok-build-day` | ![grok-build-day chrome](docs/previews/grok-build-day.svg) | ![grok-build-day content](docs/previews/grok-build-day-content.svg) |

预览由 `npm run previews` 从真实渲染路径生成（捆绑主题 JSON → 真实 Pi `Theme` 实例 → 真实渲染器 → ANSI→SVG），发布测试会逐字节比对已提交文件与全新渲染结果。预览假定终端背景与主题匹配（暗色 `#0A0A0A`、日间 `#EEEEEE`）并使用等宽字体，只验证静态渲染。

---

## 包含什么

- **主题** — 五款 JSON 主题，覆盖语法高亮、Markdown、工具卡片、Diff、选中/搜索高亮与思考色阶。
- **UI 扩展** — 可选的单行 Footer、工作区 Header、OSC 12 光标同步与运行状态指示器，颜色全部取自当前主题的语义 token。
- **工作流规范** — [`guidelines.md`](guidelines.md)，Plan → Search → Build → Verify 的交互标准。

---

## 安装

```bash
pi install https://github.com/bioShaun/pi-grok-theme   # 从 GitHub 安装
pi install . -l                                        # 从本地克隆安装
```

也可以把仓库地址加入 `~/.pi/agent/settings.json` 的 `packages`。

激活方式：`/settings` → Theme、配置中写 `"theme": "grok-build-coding"`，或 `pi --use-theme grok-build-coding`。

**Oh My Pi (omp)：** 把 `themes/omp/*.json` 复制或软链到 omp 主题目录。这些文件额外包含 `pythonMode` 与 `statusLine*` token，仅导出调色主题；chrome 扩展只支持 Pi。

---

## 主题

| 主题 | 适用场景 | 视觉特色 |
|---|---|---|
| **`grok-build-coding`** *(推荐)* | 日常开发 | 完整语法层级：薰衣草关键字、蓝色函数、青色类型、绿色字符串、橙色数字。 |
| **`grok-build`** | 安静低干扰的长会话 | 克制语法配色（蓝色关键字、青色类型、绿色字符串、琥珀数字），共用同一套着色表面。 |
| **`grok-build-day`** | 白天与明亮环境 | 中性 `#EEEEEE` 画布、`#1A1A1A` 文字与加深版语义色。 |
| **`grok-open`** | 配合模式 · 暗色 | 明确正文颜色，思考色阶在画布与编辑器表面保持可读。 |
| **`grok-open-day`** | 配合模式 · 浅色 | 同上，使用更深的 effort 色。 |

五款主题共用一套着色表面：用户消息与运行中工具为冷蓝底、错误工具为淡红底、选中项蓝调底、搜索命中琥珀底。灰阶、工具标题与 Markdown 结构保持中性（链接 URL、列表符号、引用竖线），颜色留给标题、行内代码、链接、diff 与思考色阶。

用 `/grok theme <名称|别名>` 切换，别名为 `coding`、`minimal`、`day`、`open`、`open-day`。

主题由 `scripts/theme-src/`（palette + overlay）生成：改源头后执行 `npm run build:themes`，不要手改 `themes/*.json`。

---

## 配合模式（pi-open-tui）

会话启动时若检测到已启用的 pi-open-tui，Header、Footer、输入框、工作指示器与思考预览归它所有；本包提供主题颜色、光标颜色与终端标题。

```text
/grok theme open        # 或 open-day
/grok open-tui daily    # 或 diagnostic
/reload
```

`/grok integration auto|standalone|companion` 指定下次重载的界面分工。密度预设只合并密度相关配置，保留语言、光标与图标设置。由于 pi-open-tui 共用文字与边框的思考 token，输入框边框也会更亮。分工边界与联合预览见 [docs/open-tui.md](docs/open-tui.md)。

---

## 命令

| 命令 | 作用 |
|---|---|
| `/grok`、`/grok info` | 查看工作区、模型、光标与主题状态 |
| `/grok theme [名称\|别名]` | 列出或切换主题 |
| `/grok footer [default\|minimal\|full]` | Footer 预设（`auto` 保留为旧版别名） |
| `/grok footer glyphs [auto\|unicode\|nerd\|ascii]` | 字形策略 |
| `/grok footer sep [dot\|powerline-thin\|slash\|ascii]` | 分隔符 |
| `/grok header [compact\|boxed\|on\|off]` | 可选 Header（默认关闭） |
| `/grok motion [normal\|quiet]` | 动效；宿主支持时 `quiet` 使用静态帧 |
| `/grok toggle` | 自适应与强制紧凑 Footer 之间切换 |
| `/grok open-tui [daily\|diagnostic]` | pi-open-tui 密度预设（需重载） |
| `/grok integration [auto\|standalone\|companion]` | 下次重载的界面分工 |

偏好设置原子写入 Pi agent 目录下的 `pi-grok-theme.json`（默认 `~/.pi/agent`，跟随 `PI_CODING_AGENT_DIR`）。保存失败时本次会话修改仍生效，并只提示一次。

**独立模式 chrome。** Footer 为单行：80 列及以上时右侧保留稳定的 24 列活动区，更窄时按优先级丢弃可选段（status 与 model 永不丢弃）。上下文显示 `⇣48k/200k (24%)`，紧凑形态为 `24%`，在 65% / 80% / 90% 逐级变色。Git 状态在渲染路径之外异步读取：`git?` 表示未知，成功读取前隐藏计数。OSC 12 光标跟随主题——捆绑暗色主题 `#E0AF68`，日间主题 `#B45309`。

---

## 工作流规范

```bash
cp guidelines.md ~/.pi/agent/AGENTS.md   # 全局
cp guidelines.md .pi/rules.md            # 仅当前项目
```

---

## 开发

```bash
npm run build:themes   # scripts/theme-src → themes/*.json
npm run previews       # 重新生成 docs/previews/*.svg
npm test               # 单元、回归、主题与预览门禁
npm run typecheck
```

`npm test` 门禁：每款主题通过 Pi 主题 schema 校验、显式定义全部必填与可选 token、var 引用可解析；文本、告警色、diff 颜色与配合模式色阶满足 WCAG 对比度下限；已提交预览与全新渲染逐字节一致。

---

## 已知限制

- **输入框提示符（`❯`）无法换色。** 需要通过 `ctx.ui.setEditorComponent` 替换整个编辑器，超出主题扩展范围。
- **窗口标题可能被 Pi 核心覆盖。** 下次会话启动，或工作区、分支、字形变化时会恢复。

---

## 开源协议

MIT © [earendil-works](https://github.com/earendil-works)
