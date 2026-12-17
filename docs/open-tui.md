# pi-open-tui 配合模式

Grok 提供主题、光标颜色和终端标题；pi-open-tui 负责 Header、Footer、编辑器、工作状态与思考预览。Grok 默认在会话启动时检查已注册的 `open-tui` 扩展命令，并读取同一 agent 目录的 `open-tui.json`：扩展存在且未禁用时进入配合模式，不安装或清理对方的 UI，不拦截工作消息，不启动 Footer 时钟或读取 Git 计数。分支信息仍用于终端标题。

## 分工边界与优化方向（长期有效）

配合模式下 **Header / Footer / 编辑器 / 工作状态 / 思考预览归 pi-open-tui 所有**。本主题的视觉发力点是 **Pi 核心渲染的配色层**——pi-open-tui 不提供、由主题 token 决定的部分：

- 语法高亮（`syntax*`）与 Markdown（`md*`）
- 工具卡片表面（`toolPendingBg` / `toolSuccessBg` / `toolErrorBg`）与 Diff（`toolDiff*`）
- 用户消息表面（`userMessageBg`）、选中与搜索高亮（`selectedBg` / `searchMatch*`）
- 思考等级色阶（`thinking*`，pi-open-tui 的等级文字与输入框边框直接消费这些 token）

**不要**在配合模式下重做 Footer/Header chrome、Git 计数、时钟或工作动画——那是重复劳动，且会与对方抢占界面。独立模式（standalone）的 chrome 代码仍保留，但新的视觉优化应优先落在主题 token 上，让两种模式同时受益。

**底部栏冻结开发，后续交给 pi-open-tui。** 本仓不再开发底部栏（Footer），现有独立模式的 Footer 代码保留。

主题 JSON 由 `scripts/theme-src/`（palette + overlay）生成：改源头 → `npm run build:themes` → `npm run previews` → `npm test`。不要手改 `themes/*.json`。

## 启用

安装/更新本包并 `/reload` 后执行：

```text
/grok theme open
/grok open-tui daily
/reload
```

日间主题使用 `/grok theme open-day`。两款主题在 Pi 的主题列表中分别叫 `grok-open` 和 `grok-open-day`。主题不会自动切换；请让终端本身的背景匹配主题（暗色 `#0A0A0A`，浅色 `#EEEEEE`），插件不会更改终端背景。

`/grok info` 显示当前配合状态。`/grok integration auto|standalone|companion` 保存下次 `/reload` 使用的界面分工：`auto` 为默认；`companion` 用于无法发现命令的宿主；`standalone` 用于已关闭其他界面扩展的场景。切换命令不会在运行中的任务里抢占界面。

## 信息密度

`/grok open-tui daily|diagnostic` 只合并以下配置，然后要求 `/reload`：

| 项目 | daily | diagnostic |
| --- | --- | --- |
| Footer | 放入输入框上下边框 | 独立显示 |
| 运行环境、Token、费用 | 隐藏 | 显示 |
| 单轮 TPS、TTFT、Token、费率 | 隐藏 | 显示 |
| 单轮耗时、异常停顿 | 显示 | 显示 |

语言、光标样式、图标、思考预览、扩展状态开关以及未知字段保持现有设置。不存在的配置从空对象合并，未指定字段由 pi-open-tui 使用其默认值。损坏或非对象的配置会报错并保留原文件；保存采用同目录临时文件和原子替换。

## 视觉取舍

专用主题为正文指定明确的颜色，让 pi-open-tui 使用的思考等级文字在画布和编辑器表面达到至少 4.5:1 的对比度。思考等级使用可读的色阶（暗色 cyan→blue→purple→amber；浅色基于 `#EEEEEE` 独立调色，teal→blue→purple→amber），等级本身成为视觉信号。错误工具结果使用红调背景（暗色暗红、浅色柔红）；思考正文使用独立冷灰，与代码注释区分。

P2 起，三款暗色主题（`grok-build`、`grok-build-coding`、`grok-open`）共享 `palette-dark.js` 中的 Graphite 语义层：成功卡片退至通用表面之下（`#121314`）、运行中工具冷蓝底（`#151D2B`）、失败暗红底（`#301A20`）、自定义消息中性灰底（`#18191B`），用户消息（`#1C2538`）比运行中工具更亮一档，便于定位最近提问。工具标题（`#D0D4DC`）亮于工具输出（`#ADB3BE`）、低于正文；旧 `toolAccent` 变量保留为遗留，不再被引用。Diff 增删色与工具成功/失败状态色分离；思考正文使用独立冷灰（`#919BAE`）；选中蓝调底（`#283A57`）保证 accent 选中文字 ≥4.5:1。语法密度按主题保留：minimal 克制、coding 完整（薰衣草关键字/蓝函数/橙数字）、grok-open 用 pastel 色族；grok-open 的选版结果由 `test/fixtures/grok-open-graphite-colors.json` 逐 token 守护。

两款浅色主题基于 `#EEEEEE` 独立调色，层级方向反转（越深越醒目）：标题（`#303030`）深于输出（`#4A4A4A`）、浅于正文；成功卡退至更浅（`#E9E9E9`）；用户消息（`#D6DEED`）比运行中工具（`#E3E8F1`）更深更饱和；选中底（`#D2DCEE`）保证 accent ≥4.5:1。思考色阶全档按文字可读（Off `#5F5F5F` 起），修复了旧版 Off=borderMuted 几乎不可见的缺口。Markdown 标题/行内代码/链接保留浅色 cyan/teal/blue 身份色。

结构线（Markdown 分隔线、代码围栏、fullscreen 滚动条）使用独立的 `rule` 变量，保证非文本元素至少 3:1；Markdown 结构（链接 URL、列表符号、引用竖线）保持中性色，颜色留给标题、行内代码与链接；diff 上下文行使用专门的冷灰，让增删行更突出；搜索命中使用「琥珀文字 + 琥珀底」配对，普通命中与当前命中（反色加粗）两个方向都保持可读。暗色与浅色各自通过 `test/theme-quality.js` 的 WCAG 门禁；暗色三主题与浅色两主题各有 Graphite 阅读层级测试（亮度层级、Diff≠状态色、思考正文≠注释，不锁定具体 hex），OMP 状态行另有 ≥3:1 门禁。

pi-open-tui 0.3.10 起（含实测的 0.4.10）同时使用 `thinking*` token 绘制等级文字和输入框边框，因此专用主题的边框也会更亮。`thinkingOff` 同样用于文字（effort 为 off/未知时的 footer 标签），必须按正文对比度验收。分别控制文字和边框，以及将提供商名称改为中性色，仍需上游提供独立映射；此版本没有修改上游源码。

配合模式下 `/grok motion quiet` 仅保存 Grok 独立模式的偏好，不会关闭 pi-open-tui 的字幕或动画，命令会明确说明。图标也由 `/open-tui` 控制；已配置 Nerd Font 时可选 `nerd`，需要稳定文字字形时可选 `ascii`。

自动发现按会话启动时的配置判断。使用 `/open-tui` 开关扩展后，请 `/reload` 重新分配界面；旧宿主缺少命令发现 API 时，仍保留 Footer 被替换后让出的兼容机制。

## 联合预览与验证

- [暗色联合预览](previews/grok-open-open-tui.svg)
- [浅色联合预览](previews/grok-open-day-open-tui.svg)
- [实际渲染源码版本与摘要](previews/open-tui-source.json)

预览从指定的 pi-open-tui 安装目录读取未经修改的 TypeScript 源码，在项目的 `.scratch/test-tmp` 临时目录加载，使用真实 Header、编辑器、Footer 和思考预览渲染器。工具失败和 Diff 使用真实 Pi 内容渲染器。输入数据固定，覆盖 80、100、160 列和中文路径。SVG 展示静态结果，不能代替真实终端的字体、滚动与动画验收。

```bash
npm run previews:open-tui -- /path/to/pi-open-tui
npm run previews:open-tui -- /path/to/pi-open-tui --check
PI_OPEN_TUI_DIR=/path/to/pi-open-tui npm test
npm run typecheck
# grok-open 定向内容样张（长会话 / 中文回答 / 代码与 Diff / 交互状态）：
npm run previews:open-content -- <输出目录> [主题名=grok-open] [宽度=100]
```

未设置 `PI_OPEN_TUI_DIR` 时，单元测试跳过可选的联合预览测试；主题、配合模式、预设保存测试仍运行。联合预览记录来源包版本、源码摘要与 Pi 版本；上游变化后应检查差异并重新生成。

**版本适配状态**：联合预览脚本已适配 pi-open-tui 0.4.x（实测 0.4.10，Node v22.23.2，Pi 0.84.2）。0.4.x 将源码移入 `extensions/open-tui/` 并改用 `decorateOpenTuiEditor` 装饰真实 Pi `CustomEditor`（不再导出 `OpenTuiEditor` 类）；脚本按相对路径递归暂存未修改源码（保留子目录、排除依赖目录），对相对路径与内容计算稳定摘要，并保留 0.3.10 包根顶层 `.ts` 布局的回退支持。提交的联合预览基于 0.4.10 重新生成；上游变化后应检查 `open-tui-source.json` 差异并重新生成。预览进程强制 truecolor（`scripts/preview-color-env.js`），使加粗标题、Markdown 加粗与 Diff 单词反色与真实终端一致。
