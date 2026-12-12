# Grok Graphite 验收报告

**结论：A→B→C→D 四阶段技术验收全部通过；用户已选完整 Graphite（2026-12-12）。P2（共享语义提取 + 浅色独立调色）已完成，169/169 测试通过，grok-open 选版色值逐 token 不变。A–D/P2 执行期间未做 git commit/push；收尾提交与推送按用户指示执行。**

- 仓库：`/home/tcuni-claw/pi/pi-grok-theme`，基线 HEAD `4697f90eeb00e017e29de9146dd65950f56f1e86`（本轮成果随收尾提交入库）
- 环境：Node v22.23.2；pi-coding-agent / pi-tui 0.84.2；pi-open-tui **0.4.10**（`/home/tcuni-claw/.pi/agent/npm/node_modules/pi-open-tui`）
- 范围：仅 `grok-open` 暗色实例的 Pi 配色层；Header/Footer/editor chrome 仍归 pi-open-tui 所有，未重建；未手改 `themes/*.json`（全部由 `scripts/theme-src/` 生成）。

## 1. 修改文件

**配色源（唯一色彩改动入口）**
- `scripts/theme-src/overlay-open.js` — 新增 `graphiteP0Vars/Colors`、`graphiteP1Vars/Colors`，仅合并进暗色 `overlayOpen`；`overlayOpenDay` 与共享 palette 不动。

**预览/测试基础设施（A 阶段修复与保真升级）**
- `scripts/render-open-tui-preview.js` — 适配 0.4.10（`decorateOpenTuiEditor` 双 API 分支、递归按相对路径暂存 .ts、footer hooks 补 `scheduleGitRefresh`、sessionManager fixture 补 `getLeafId/getSessionId`、editor 实例补 no-op `handleMouse`）。
- `scripts/render-previews.js` — SGR 7/27 反色按真实终端语义绘制；OSC 133 全剥离（BEL/ST）；子进程 env 显式 `FORCE_COLOR:"3"`。
- `scripts/preview-color-env.js` — **新建**，chalk truecolor shim，作为所有预览/测试入口的第一个 import。
- `scripts/render-grok-open-content.js` — **新建**，grok-open 定向内容样张入口（真实 Pi 渲染链 + 固定 fixture）。
- `package.json` — 新增 `previews:open-content` alias。
- `test/theme-quality.js` — 新增 2 个暗色专属测试（Off/正文三表面可读；Graphite 阅读层级，不锁 hex）。
- `test/release.test.js` — helper 首导入顺序修正（避免 chalk level 锁死 0）。
- `test/git-status.test.js` — 超时测试加 ref'd keepAlive，修复**既有**事件循环提前退出故障（见 §6）。

**生成产物与文档**
- `themes/grok-open.json` — build 生成，**唯一变化的主题 JSON**。
- `docs/previews/` — 9 个文件重新生成（6 张 grok-build* 为保真升级：bold/inverse/OSC 修复，主题色未变；2 张 grok-open*-open-tui.svg + open-tui-source.json）。
- `docs/open-tui.md`、`README.md`、`README.zh-CN.md` — 修订共享表面/标题层级等与新配色不符的描述；补 0.4.10 适配状态、thinkingOff 文字用途、定向样张命令。

**交付产物（`.scratch/grok-graphite/`：Markdown 记录入库；样张/快照/审计工具为会话本地证据，按仓库惯例 gitignore，保留在工作区）**
- `artifacts/before|p0|after/` — 三组真实渲染对照（联合 SVG + source.json + 主题快照 + 4 张定向样张 + png/）。
- `artifacts/*/notes.md`、`artifacts/after/contrast-audit.md`、`artifacts/before/script-upgrade-diff.txt`、`first-check-failure.log`、`committed/`（HEAD 原件备份）。
- `tools/` — svg2png.mjs、split.mjs、contrast-audit.mjs（含 sharp 依赖）。
- `head-check/` — HEAD 版 git-status 镜像（既有故障证据）。

## 2. 复现命令

```bash
cd /home/tcuni-claw/pi/pi-grok-theme
export PI_OPEN_TUI_DIR=/home/tcuni-claw/.pi/agent/npm/node_modules/pi-open-tui
npm run build:themes
npm run previews
npm run previews:open-tui -- "$PI_OPEN_TUI_DIR"
npm run previews:open-tui -- "$PI_OPEN_TUI_DIR" --check
npm test                      # 165/165，含可选联合预览测试（ok 80）
npm run typecheck
git diff --check
diff -qr .scratch/grok-graphite/artifacts/before/themes themes   # 预期 exit 1，仅 grok-open.json 不同
# 定向样张（before/p0/after 同法，换输出目录与主题快照）
node scripts/render-grok-open-content.js .scratch/grok-graphite/artifacts/after
# 转图 / 切分 / 审计
node .scratch/grok-graphite/tools/svg2png.mjs <srcDir> <destDir>
node .scratch/grok-graphite/tools/split.mjs <session.png> <top.png> <bottom.png>
node .scratch/grok-graphite/tools/contrast-audit.mjs themes/grok-open.json <out.md>
```

## 3. 三组真实渲染对照

同一画布 `#0A0A0A`、width=100、固定 fixture（Date.now=1700000000000）。每组含联合预览（header/editor/footer 80–160 列）+ 4 张定向样张；PNG 便于直接目检，SVG 为原始产物。

| 样张 | Before（HEAD 原配色） | P0（工具/消息/Markdown） | 完整 Graphite（P0+P1） |
|---|---|---|---|
| 联合预览 | [SVG](artifacts/before/grok-open-open-tui.svg) · [PNG](artifacts/before/png/grok-open-open-tui.png) | [SVG](artifacts/p0/grok-open-open-tui.svg) · [PNG](artifacts/p0/png/grok-open-open-tui.png) | [SVG](artifacts/after/grok-open-open-tui.svg) · [PNG](artifacts/after/png/grok-open-open-tui.png) |
| 长会话（12 工具混合三态） | [SVG](artifacts/before/grok-open-session.svg) · [上](artifacts/before/png/session-top.png)/[下](artifacts/before/png/session-bottom.png) | [SVG](artifacts/p0/grok-open-session.svg) · [上](artifacts/p0/png/session-top.png)/[下](artifacts/p0/png/session-bottom.png) | [SVG](artifacts/after/grok-open-session.svg) · [上](artifacts/after/png/session-top.png)/[下](artifacts/after/png/session-bottom.png) |
| 中文回答（标题/列表/链接/引用/表格） | [SVG](artifacts/before/grok-open-answer.svg) · [PNG](artifacts/before/png/grok-open-answer.png) | [SVG](artifacts/p0/grok-open-answer.svg) · [PNG](artifacts/p0/png/grok-open-answer.png) | [SVG](artifacts/after/grok-open-answer.svg) · [PNG](artifacts/after/png/grok-open-answer.png) |
| 代码与 Diff（python/ts/shell + 单词反色） | [SVG](artifacts/before/grok-open-code-diff.svg) · [PNG](artifacts/before/png/grok-open-code-diff.png) | [SVG](artifacts/p0/grok-open-code-diff.svg) · [PNG](artifacts/p0/png/grok-open-code-diff.png) | [SVG](artifacts/after/grok-open-code-diff.svg) · [PNG](artifacts/after/png/grok-open-code-diff.png) |
| 交互态（选中/搜索正反色/思考 Off→Max） | [SVG](artifacts/before/grok-open-interactive.svg) · [PNG](artifacts/before/png/grok-open-interactive.png) | [SVG](artifacts/p0/grok-open-interactive.svg) · [PNG](artifacts/p0/png/grok-open-interactive.png) | [SVG](artifacts/after/grok-open-interactive.svg) · [PNG](artifacts/after/png/grok-open-interactive.png) |

目检要点（详见 `artifacts/p0/notes.md`、`artifacts/after/notes.md`）：
- **Before 问题**：工具标题暗于输出、成功卡偏亮、用户消息与运行中工具背景几乎无差、thinkingOff 几乎不可见、旧语法色高饱和。
- **P0 修复**：标题亮于输出且低于正文；成功卡退至 surface1 之下；用户消息（L≈0.0186）明显亮于运行中工具（L≈0.0120）；搜索琥珀正反色 ≥4.5；中文正文中路径/命令薄荷青一眼可辨。
- **完整 Graphite 追加**：pastel 语法更柔和、Diff 与状态色分离、Off→Max 全档可读、编辑器边框（high）不过亮。**未触发任何按组撤回**。

## 4. 偏离候选色值的记录（共 2 处，其余全部按候选值落地）

| token | 候选 | 最终 | 原因 |
|---|---|---|---|
| thinkingOff | #626976 | **#8C8C8C** | 核实上游 0.4.10 `footer.ts:546` 将 off/未知等级绘制为**文字**；#626976 在 surface2 仅 ≈3.2:1。#8C8C8C 三背景最低 5.18:1，中性灰表“无思考”，亮度低于 minimal，色阶秩序保留。已补测试。 |
| selectedBg | #293B58 | **#283A57** | D 审计发现 `session-selector.js:421` 选中行真实绘制 accent 文字于 selectedBg；#293B58 时 4.48:1 略低于门槛，微调一档后 4.55:1。ΔRGB=(1,1,1)，视觉可忽略。P0 快照保留 #293B58 作历史记录。 |

最终色值全表见 `scripts/theme-src/overlay-open.js`（graphiteP0Vars/Colors、graphiteP1Vars/Colors）与 `artifacts/after/grok-open.json`。

## 5. 对比度审计（84 项组合，全部通过）

完整明细：[artifacts/after/contrast-audit.md](artifacts/after/contrast-audit.md)。阅读文字门槛 4.5:1，结构线 3:1。

| 组 | 最低比值 | 组合 |
|---|---|---|
| 正文 / muted | 15.14 / 6.20:1 | fg / muted on #0A0A0A |
| 工具三态表面文字 | 5.16:1 | diffContext on 错误底 #301A20 |
| 结构线（三背景） | 3.22:1 | rule on surface2（门槛 3:1） |
| 画布文字（语法/Markdown） | 4.76:1 | quoteRule on #0A0A0A |
| 搜索正反色 | 6.07:1 | amber ↔ #443316 双向 |
| Diff 单词反色 | 6.97:1 | 错误底 on removed（added 10.75:1） |
| 思考色阶（含 Off，三背景） | 5.18:1 | Off on surface2 |
| 消息卡正文 | 11.71:1 | fg on 用户消息底 |
| 选中行 accent 文字 | 4.55:1 | accent on #283A57 |

## 6. 测试结果

| 检查 | 结果 |
|---|---|
| `npm test`（含 PI_OPEN_TUI_DIR） | **165 pass / 0 fail / 0 cancelled / 0 skipped**；可选联合预览测试实际执行（`real open-tui editor/footer fit widths and match committed previews`，ok 80） |
| 新增测试 | `grok-open thinkingOff and thinkingText read as text on all companion surfaces`；`grok-open keeps the graphite reading hierarchy (no hex lock-in)`（亮度层级 + Diff≠状态色 + 思考正文≠注释） |
| `npm run typecheck` | 通过 |
| `git diff --check` | 通过 |
| `diff -qr before/themes themes` | exit 1，**仅 grok-open.json 不同**；其余四款 Pi 主题 + 三个 OMP JSON 逐字节不变 |
| before/after `open-tui-source.json` | `cmp` 一致（上游源码零改动） |
| 对比度审计 | 84/84 通过 |

**既有故障说明（非本轮回归）**：HEAD 原版即有 6 个 git-status 测试 cancelledByParent（`git-status.ts:241` abort timer `unref()` 致空转进程提前退出）。已用 HEAD 镜像（`head-check/`）复现同样 5 pass/6 cancelled 证实；最小测试侧修复（超时测试内 ref'd keepAlive + finally clearTimeout）后 11/11 通过。未改上游源码。

**预览保真升级（A，单独记录）**：原预览子进程 chalk level=0 静默丢弃 bold/inverse/underline，且 OSC 133 损坏 SVG XML。修复后**所有**联合 SVG（含 day 与 build 系）出现保真差异（如 bold "GROK BUILD"、diff 反色），但对应主题 JSON 未变。差异清单与 HEAD 原件备份见 `artifacts/before/script-upgrade-diff.txt`、`artifacts/before/committed/`；首次 `--check` 失败日志见 `first-check-failure.log`。

## 7. 建议选版：完整 Graphite（P0+P1）

1. P0 已解决全部阅读层级问题，但 **thinkingOff 在 P0 中仍是旧暗值**（交互样张可见几乎不可见）；完整 Graphite 将其修至 5.18:1，且 Off→Max 色阶秩序保留。
2. P1 的 pastel 语法与 Diff 分离使长代码/长会话更柔和，目检确认**没有让任何元素更抢眼**（边框亮度与旧版相当），未触发撤回条件。
3. 审计证明完整 Graphite 在 84 项真实组合上全部达标，最低阅读比值 4.55:1，无新增风险。
4. 若偏好最小改动面，P0 也是可接受的独立版本（仅 15 个变量），但需接受 Off 不可读与旧语法色两个已知缺口。

**选版结果（2026-12-12）：kent 确认采用完整 Graphite。P2 已完成（见 §10）：共享语义提取到 palette-dark，浅色基于 #EEEEEE 独立调色，OMP 导出同步，grok-open 选版结果由回归夹具守护。**

## 8. 未验证项与已知限制

- **静态 SVG 不能代替真实终端**：中文/CJK 字体回退与换行、滚动定位、动画/motion、块光标与 Nerd Font 字形在真实终端的表现、truecolor 降级（256/16 色终端）均待真人验证。预览为固定 fixture，未跑真实流式会话与 git 刷新。
- **day 主题 thinkingOff 缺口**：已在 P2 修复（两款 day 主题 Off #5F5F5F，全色阶在三浅表面 ≥4.5:1，见 §10）。
- **dim-on-selectedBg ≈2.2:1**：选中行前缀/右侧元数据用共享 palette 的 dim（#6C6C6C），属装饰性降噪文字，所有主题共有；不能为 grok-open 单独改而不影响其他主题，记录为上游组合限制。
- pi-tui 0.84.x Editor 无 `handleMouse`（≥1.6 才有），fixture 层补 no-op；静态预览不派发鼠标事件，真实鼠标交互待上游升级后验证。

## 9. 交接说明

- 所有样张、快照、审计与工具位于本目录（`.scratch/grok-graphite/`，证据类产物 gitignore、仅存工作区）；跨工作区交接时请整目录复制，并带上 `scripts/render-grok-open-content.js`、`scripts/preview-color-env.js` 及 §1 所列修改文件。
- 复现仅需 §2 命令与本机 pi-open-tui 0.4.10 路径；`tools/node_modules`（sharp）已就位，缺失时 `npm --prefix .scratch/grok-graphite/tools install sharp`。
- 选版与 P2 均已完成，收尾提交/推送按用户指示执行；后续主题改动请基于最新提交继续，勿回退到 before 快照。

## 10. P2 · 共享提取与浅色独立调色（选版后）

详细决策与候选微调记录：[p2/notes.md](p2/notes.md)。

**范围**：把 Graphite 稳定语义变量提取到共享调色板（暗色三主题共用），浅色基于 `#EEEEEE` 独立调色，OMP 导出同步；保留 minimal↔coding 语法密度差异。**grok-open 选版结果逐 token 不变**（解析色值与 `test/fixtures/grok-open-graphite-colors.json` 0 差异；仅 vars 名称重构）。

**修改文件（P2 增量）**
- `scripts/theme-src/palette-dark.js` — 新增/更新共享语义变量（工具层级、表面分层、选中搜索、md 结构、Diff≠状态、思考色阶）；toolAccent 留作遗留。
- `scripts/theme-src/palette-day.js` — 浅色独立调色：层级反转、表面分层、选中 accent≥4.5、Diff 分离、全档可读色阶（修 Off 缺口）、dim #808080（OMP 分隔线≥3）。
- `scripts/theme-src/overlay-base.js` / `overlay-coding.js` / `overlay-day.js` — colors 引用共享语义变量；语法密度与浅色 md 身份色保留。
- `scripts/theme-src/overlay-open.js` — 缩减为 grok-open pastel 语法专属；companionOverlay 去掉 effort 参数。
- `test/theme-quality.js` — Off 门禁扩到 grok-open-day；层级测试扩为暗色三主题+浅色两主题；新增 day 色阶、OMP 状态行、选版色值回归夹具（+4 测试）。
- `test/test.js` — 遗留 mdHeading 断言更新（暗色 headingIce / 浅色 cyan）。
- `test/fixtures/grok-open-graphite-colors.json` — **新建**，选版色值回归夹具（55 token）。
- `themes/*.json` ×8 — build 重生成（grok-open 渲染色不变；其余四款 Pi + 三款 OMP 按新语义更新）。
- `docs/previews/`、`README.md`、`README.zh-CN.md`、`docs/open-tui.md` — 重生成与描述同步。

**验证**

| 检查 | 结果 |
|---|---|
| npm test | **169/169**（165 + 4 新），0 失败 0 跳过 |
| typecheck / git diff --check / previews --check | 通过 |
| grok-open 选版色值 | 与夹具 0 差异（逐 token） |
| 逐主题对比度审计 | 5 主题 0 失败（暗色 84 项、build 系 81 项）；全局最低暗色 3.22:1 / 浅色 3.16:1（rule on surface2，门槛 3:1） |
| before/after open-tui-source.json | 一致（上游零改动） |
| 目检 | coding 长会话层级正确；open-day Off→Max 全档可读、选中/搜索正反色清晰 |

**P2 对照产物**（`.scratch/grok-graphite/p2/`）
- 四款主题 before/after 各 4 张样张 + png/（含 session-top/bottom）：`p2/before/<theme>/`、`p2/after/<theme>/`
- 联合预览（暗浅）：`p2/before/joint/`、`p2/after/joint/`
- 主题快照：`p2/before/themes/`、`p2/after/themes/`；逐主题审计：`p2/after/contrast-<theme>.md`

**已知限制更新**：day Off 缺口已修复；dim-on-selectedBg 仍为上游共享装饰性限制（暗色≈2.2:1、浅色≈2.9:1）；静态 SVG 与真实终端差异待真人验证（同 §8）。