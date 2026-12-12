# Grok Graphite：暗色配合主题执行方案

> 可直接派给执行 Agent：在 `pi-grok-theme` 仓库根目录按本文执行 A → B → C → D。交付新版联合预览、`grok-open` 候选主题、同源前后对照和验证记录。完成 D 后停下，交用户选版。Graphite 是方案代号，沿用 `/grok theme open`。

## 目标与范围

让长会话中三个问题更容易回答：**我上次问了什么？Agent 执行了什么、哪里失败了？回答中哪些路径和命令可以直接使用？** 保留 `#0A0A0A` 画布、`#E1E1E1` 正文。操作标题亮于普通输出，用户消息与运行中工具能区分，行内代码从中文正文中突出；长代码和大段 Diff 保持柔和。

- 先读 `AGENTS.md`、`docs/open-tui.md`、`package.json`、`test/theme-quality.js`。执行 `git status --short`，记录起始提交和已有改动；遇到会覆盖用户工作的生成文件，先隔离工作区。临时产物放 `.scratch/grok-graphite/artifacts/`，遵守本机临时目录及 slot 规则。
- 本轮仅调整 `grok-open` 的 Pi 配色。Header、Footer、编辑器、工作状态与思考预览由 pi-open-tui 渲染。保留用户配置、上游源码、主题名称与命令。其他四款 Pi 主题及三个 OMP 导出的 JSON 必须与执行前逐字节相同；联合预览升级可能同时更新暗、浅两张 SVG。
- 若分派多人：A 负责预览和对照场景，B/C 由同一人顺序改色，D 由集成人执行。A 交付基线前不写主题产物；禁止多个执行者同时生成同一批文件。

## A · P0 修复联合预览，先留基线

- [ ] 确认本机 `pi-open-tui` 包根目录，设 `PI_OPEN_TUI_DIR` 为该绝对路径，读取其 `package.json` 确认版本。记录 Node、Pi、pi-open-tui 版本。保存 `themes/` 原始快照。以下命令在同一 shell 中运行，先替换路径：

```bash
export PI_OPEN_TUI_DIR='/实际路径/pi-open-tui'
export OUT='.scratch/grok-graphite/artifacts'
mkdir -p "$OUT/before" "$OUT/p0" "$OUT/after"
cp -R themes "$OUT/before/"
node -v
git rev-parse HEAD
npm run previews:open-tui -- "$PI_OPEN_TUI_DIR" --check
```

- [ ] 记录首次检查结果。区分源码加载失败、API 不兼容和已提交预览过期。旧脚本 `scripts/render-open-tui-preview.js` 只复制顶层 `.ts`，并按固定文件名加载组件。先核实目标 0.4.x 的实际入口、依赖树和导出签名，再做最小适配。若现有脚本已兼容，直接复用。缺少目标包时报告所需路径，可继续制作独立内容对照，但联合验收标为阻塞。
- [ ] 涉及加载行为变更时，先用实际包或最小目录夹具复现并保留失败输出，再实现并记录通过输出。保留原 0.3.10 布局支持；按相对路径暂存所需源码，保留子目录，按稳定顺序对相对路径和内容计算摘要。排除依赖目录和无关文件，清理暂存目录。仍调用真实上游渲染器，`--check` 只比对、不写文件。更新 `docs/open-tui.md` 的版本说明，注明实测版本。
- [ ] 复用 `scripts/render-content-preview.js` 和 `scripts/render-previews.js` 的真实 Pi 渲染链，为 **`grok-open` 本身** 输出内容样张。现有普通预览若未覆盖它，增加可重复运行的定向入口或本地对照脚本，交付调用命令。不要把 `grok-build-coding` 样张当作暗色配合主题。按下表固定场景后再采集 before。

| 样张 | 固定内容 | 观察点 |
|---|---|---|
| 联合界面 | 80、100、160 列，中文路径，daily；另看 diagnostic | 截断、等级文字和边框亮度，暗浅预览都能生成 |
| 长会话 | 两次用户提问，至少 10 次混合 Read/Bash/Edit/Grep，含运行中、成功和失败 | 能快速找到最近提问、失败工具和命令；成功输出不抢眼 |
| 中文回答 | 标题、列表、链接、引用、表格、`/project/示例/result/summary.xlsx`、`npm run build:themes` | 路径和命令清楚，链接与代码可区分 |
| 代码与 Diff | Python、TypeScript、Shell；多行增删、未变上下文、单词级反色 | 标点可读，注释不抢眼，反色文字清晰 |
| 交互状态 | 选中项、普通与当前搜索命中、Off 至 Max | 高亮可定位，低等级可读，高等级边框不过亮 |

- [ ] 在**未调色**前运行下列命令，并把定向内容样张一并放入 `before/`。固定宽度、数据、时间、字体设置和上游版本；不用仓库旧版 SVG 代替 before。若升级了预览脚本，先单独记录这一步产生的差异。

```bash
npm run previews:open-tui -- "$PI_OPEN_TUI_DIR"
npm run previews:open-tui -- "$PI_OPEN_TUI_DIR" --check
cp docs/previews/grok-open*-open-tui.svg docs/previews/open-tui-source.json "$OUT/before/"
```

## B · P0 先改工具、消息、Markdown

- [ ] 从 `scripts/theme-src/overlay-open.js` 入手。`companionOverlay()` 同时服务暗、浅主题；仅给暗色实例合并独立 `varsExtra` 和 `colors` 覆盖，保留继承的 `orange` 等变量。不要修改共享对象或手改 `themes/*.json`。下表左列为已有 Pi token，右列是首轮候选值，**尚未验收**。在 `varsExtra` 定义语义变量，在 `colors` 引用；不要给 Pi 增加未知 token。

| Token | 候选值 | 用途 |
|---|---|---|
| `toolTitle` / `toolOutput` | `#D0D4DC` / `#ADB3BE` | 标题亮于普通输出、低于正文 |
| `toolSuccessBg` / `toolPendingBg` / `toolErrorBg` | `#121314` / `#151D2B` / `#301A20` | 成功退后、运行冷蓝、失败暗红 |
| `customMessageBg` / `userMessageBg` | `#18191B` / `#1C2538` | 普通消息与用户消息分层 |
| `selectedBg` / `searchMatchBg` | `#293B58` / `#443316` | 蓝色选中、琥珀搜索；保留现有命中文字色并验证反色 |
| `mdHeading` / `mdCode` / `mdLink` | `#A9C7FF` / `#75C9C3` / `#82ADFF` | 标题冰蓝、代码薄荷青、链接蓝 |
| `mdQuote` / `mdQuoteBorder` / `mdListBullet` | `#ABB3C0` / `#727D90` / `#8591A6` | 引用和列表结构降噪 |

- [ ] 运行 `npm run build:themes`、`node --test test/theme-quality.js`，重新生成同场景样张，存到 `p0/`，含 `themes/grok-open.json` 快照。重点看长会话：如果标题连续出现比回答还抢眼，先降低标题亮度；若用户与运行中工具仍相似，优先拉开背景明度。记录最终值和理由。

## C · P1 语法、Diff、思考等级

- [ ] 在 B 的暗色覆盖上继续。Diff 与成功/失败状态色分开，思考正文与注释分开，避免全局替换 `muted`、`green`、`red`。按下表试色：

| Token | 候选值（与左列顺序一致） |
|---|---|
| `syntaxKeyword` / `syntaxFunction` / `syntaxType` | `#B8A7F5` / `#82ADFF` / `#7ED4DD` |
| `syntaxString` / `syntaxNumber` | `#A4D4A2` / `#EFB584` |
| `syntaxVariable` / `syntaxOperator` / `syntaxPunctuation` | `#D3D7DF` / `#A8B1C2` / `#919AAA` |
| `syntaxComment` / `thinkingText` | `#8993A3` / `#919BAE` |
| `toolDiffAdded` / `toolDiffRemoved` / `toolDiffContext` | `#86D6A0` / `#F08E98` / `#8892A2` |
| `thinkingMinimal` / `thinkingLow` / `thinkingMedium` | `#939CAA` / `#B4BFCE` / `#75C9DB` |
| `thinkingHigh` / `thinkingXhigh` / `thinkingMax` | `#82ADFF` / `#B69AF5` / `#F0BA70` |

- [ ] 单独核实上游对 `thinkingOff` 的使用。原建议 `#626976` 不适合作为暗底小字；若绘制文字，选在三种背景上均达 4.5:1 的灰色并补测试；若只绘制装饰边框，比较原值和候选值后取更安静的一版。现有 companion 测试未覆盖 Off。
- [ ] 若 P1 使代码、Diff 或边框更抢眼，可按组撤回该组源文件覆盖并重新生成。保留 P0 样张供比较。

## D · 验证与交付

- [ ] 执行以下检查；沿用 A 中的环境变量。测试失败先定位具体 token、背景或渲染差异，调整候选值，保留现有门槛。修改后重新生成受影响产物。

```bash
npm run build:themes
npm run previews
npm run previews:open-tui -- "$PI_OPEN_TUI_DIR"
npm run previews:open-tui -- "$PI_OPEN_TUI_DIR" --check
npm test
npm run typecheck
git diff --check
diff -qr "$OUT/before/themes" themes
cp docs/previews/grok-open*-open-tui.svg docs/previews/open-tui-source.json themes/grok-open.json "$OUT/after/"
git status --short
```

`diff -qr` 预期退出码为 1，且**只有** `grok-open.json` 不同；单独运行该行，避免 `set -e` 中断后续步骤。确认 `npm test` 实际执行了可选联合预览测试。按 A 的定向入口输出 `after/` 内容样张，核对 before/after 的 `open-tui-source.json` 一致。

- [ ] 核验普通文字与实际背景对比度 ≥ 4.5:1，结构线 ≥ 3:1；检查工具三态、搜索正反色、Diff 单词反色、思考等级在 `terminalBg`、`surface1`、`surface2` 上的表现。记录最低比值和对应组合。补足新增风险场景的测试，优先验证层级或可读性，不锁死候选十六进制值。
- [ ] 在相同背景 `#0A0A0A`、字号和终端宽度下对照 before / P0 / after。人工查看中文换行、滚动定位、字体回退与边框；若只有静态 SVG，明确列出待真人验证项。同步修订 `docs/open-tui.md`、中英文 README 中与实际配色不符的共享表面、标题层级等描述。
- [ ] 交付 `.scratch/grok-graphite/result.md`：列出修改文件、版本与复现命令、三组样张相对链接、建议选版和原因、偏离候选色值的记录、测试结果和未验证项。确保接收方能访问本地文件；跨工作区交接时附上样张和定向脚本。只在全部必需检查通过后标记技术验收完成。

## 用户选版后的 P2（另行安排）

确认采用 P0 或完整 Graphite 后，再评估将稳定语义变量提取到共享调色板。按 `grok-build-coding`、`grok-build`、`grok-open-day`、`grok-build-day` 分别验证，浅色基于 `#EEEEEE` 独立调色。届时同步检查 OMP 导出，保留 minimal 与 coding 的语法密度差异。
