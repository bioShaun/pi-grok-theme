# pi-open-tui 配合模式

Grok 提供主题、光标颜色和终端标题；pi-open-tui 负责 Header、Footer、编辑器、工作状态与思考预览。Grok 默认在会话启动时检查已注册的 `open-tui` 扩展命令，并读取同一 agent 目录的 `open-tui.json`：扩展存在且未禁用时进入配合模式，不安装或清理对方的 UI，不拦截工作消息，不启动 Footer 时钟或读取 Git 计数。分支信息仍用于终端标题。

## 分工边界与优化方向（长期有效）

配合模式下 **Header / Footer / 编辑器 / 工作状态 / 思考预览归 pi-open-tui 所有**。本主题的视觉发力点是 **Pi 核心渲染的配色层**——pi-open-tui 不提供、由主题 token 决定的部分：

- 语法高亮（`syntax*`）与 Markdown（`md*`）
- 工具卡片表面（`toolPendingBg` / `toolSuccessBg` / `toolErrorBg`）与 Diff（`toolDiff*`）
- 用户消息表面（`userMessageBg`）、选中与搜索高亮（`selectedBg` / `searchMatch*`）
- 思考等级色阶（`thinking*`，pi-open-tui 的等级文字与输入框边框直接消费这些 token）

**不要**在配合模式下重做 Footer/Header chrome、Git 计数、时钟或工作动画——那是重复劳动，且会与对方抢占界面。独立模式（standalone）的 chrome 代码仍保留，但新的视觉优化应优先落在主题 token 上，让两种模式同时受益。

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

专用主题为正文指定明确的颜色，让 pi-open-tui 使用的思考等级文字在画布和编辑器表面达到至少 4.5:1 的对比度。思考等级使用可读的色阶（暗色 cyan→blue→purple→amber；浅色用更深的 effort 色变体），等级本身成为视觉信号。错误工具结果使用淡红色背景；思考正文使用柔和的辅助文字色。

五个主题共享同一套着色表面：用户消息冷蓝底、运行中工具微蓝底、错误工具淡红底、选中项蓝调底、搜索命中琥珀底。灰阶与工具标题同样保持中性（工具标题使用独立的 `toolAccent` 变量，介于 muted 与次要文字之间），色相只留给语义。结构线（Markdown 分隔线、代码围栏、fullscreen 滚动条）使用独立的 `rule` 变量，保证非文本元素至少 3:1；Markdown 结构（链接 URL、列表符号、引用竖线）保持中性色，颜色留给标题、行内代码与链接；diff 上下文行退为辅助文字色，让增删行更突出；搜索命中使用「琥珀文字 + 琥珀底」配对，普通命中与当前命中（反色加粗）两个方向都保持可读。暗色与浅色各自通过 `test/theme-quality.js` 的 WCAG 门禁。

pi-open-tui 0.3.10 同时使用 `thinking*` token 绘制等级文字和输入框边框，因此专用主题的边框也会更亮。分别控制文字和边框，以及将提供商名称改为中性色，仍需上游提供独立映射；此版本没有修改上游源码。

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
```

未设置 `PI_OPEN_TUI_DIR` 时，单元测试跳过可选的联合预览测试；主题、配合模式、预设保存测试仍运行。联合预览记录来源包版本、源码摘要与 Pi 版本；上游变化后应检查差异并重新生成。

**已知版本漂移**：提交的联合预览基于 pi-open-tui 0.3.10（顶层 `.ts` 源码布局）。0.4.x 重构了包布局（源码移入 `extensions/` 等目录），现有预览脚本无法直接加载，需先适配脚本再重新生成联合预览。在此之前，联合预览 SVG 反映的是 0.3.10 时代的渲染，思考色阶等主题侧变化以 `themes/grok-open*.json` 为准。
