# P2 调色记录（共享提取 + 浅色独立调色）

选版结论：完整 Graphite（2026-12-12，kent）。P2 在其基础上把稳定语义变量提取到共享调色板，并对浅色独立调色。**grok-open 的选版结果逐 token 不变**（解析色值与 `test/fixtures/grok-open-graphite-colors.json` 0 差异；vars 名称重构不影响渲染）。

## 1. 暗色共享提取（palette-dark.js）

| 语义组 | 共享变量 | 值 | 来源 |
|---|---|---|---|
| 工具层级 | toolTitleFg / toolOutputFg | #D0D4DC / #ADB3BE | Graphite P0，原 grok-open 专属 → 共享 |
| 表面分层 | successSurface / customSurface / userSurface / pendingSurface / errorSurface | #121314 / #18191B / #1C2538 / #151D2B / #301A20 | 同上；userSurface/pendingSurface/errorSurface 原地更新 |
| 选中/搜索 | selectSurface / searchSurface | #283A57 / #443316 | 同上（含 D 阶段 accent 微调） |
| Markdown 结构 | headingIce / codeMint / linkBlue / quoteFg / quoteRule / listBulletFg | #A9C7FF / #75C9C3 / #82ADFF / #ABB3C0 / #727D90 / #8591A6 | 同上 |
| Diff≠状态 | diffAdded / diffRemoved / diffContext | #86D6A0 / #F08E98 / #8892A2 | Graphite P1 → 共享 |
| 思考色阶 | thinkingBody / rampOff…rampMax | #919BAE / #8C8C8C…#F0BA70 | 同上；Off 按文字验收 |

- `overlay-base.js` / `overlay-coding.js` 的 colors 改为引用共享语义变量；**语法密度保留各自身份**（minimal：蓝关键字/正文色函数/琥珀数字；coding：薰衣草关键字/蓝函数/橙数字）。
- `overlay-open.js` 缩减为仅 grok-open 的 pastel 语法族；`companionOverlay()` 去掉 effort 参数（色阶已在共享层），仅补 `text:"fg"`。
- `toolAccent` 保留为遗留变量（不再被引用），避免破坏可能的外部引用。
- grok-build/coding 由此获得与 grok-open 相同的阅读层级：标题亮于输出、成功卡退后、用户消息亮于运行中工具、Off 可读、Diff 与状态色分离。

## 2. 浅色独立调色（palette-day.js，基于 #EEEEEE）

层级方向反转（越深越醒目）；全部为新候选值，按门禁与目检验收：

| 组 | 值 | 说明 |
|---|---|---|
| toolTitleFg / toolOutputFg | #303030 / #4A4A4A | 标题深于输出、浅于正文 #1A1A1A（旧版 toolAccent #4A4A4A 亮于 fgSecondary #3A3A3A，层级 inverted） |
| successSurface / customSurface | #E9E9E9 / #E0E0E0 | 成功退至更浅；自定义消息中性层 |
| userSurface / pendingSurface | #D6DEED / #E3E8F1 | 用户消息更深更饱和，与运行中工具分离（旧版两者几乎无差） |
| errorSurface / selectSurface | #EDD3D6 / #D2DCEE | 柔红失败；选中底变浅使 accent #2E5CB8 达 4.56:1（旧 #C7D2E6 仅 4.13） |
| searchSurface | #F1DDB4（保留） | 琥珀对 5.32:1 双向，已达标 |
| diffAdded / diffRemoved / diffContext | #236040 / #A03048 / #4F5866 | 与状态色 green #3F6212 / red #B91C1C 分离 |
| thinkingBody / rampOff…rampMax | #525C6C / #5F5F5F…#92400E | 全档按文字 ≥4.5:1（三浅表面）；**修复 Off=borderMuted #D4D4D4 几乎不可见的已知缺口** |
| dim | #9C9C9C → #808080 | OMP 状态行分隔线在 surface1 上 2.16→3.11:1（≥3 门禁） |
| md / syntax | 保留 cyan/teal/blue 与完整语法密度 | 画布对比度均已达标，身份色不动 |

候选微调（设计验证期，2 处）：diffAdded #276B44→#236040（errorSurface 上 4.54→5.28，留裕量）；diffContext #5A6472→#4F5866（errorSurface 上 4.25 不达标→5.10）。

## 3. OMP 导出同步

- 三个 OMP JSON 随 Pi colors 自动重生成；statusLine* token 映射不变。
- 新增门禁：状态行文字/分隔线在 statusLineBg 上 ≥3:1（chrome 短标签，与 warning/error 同档）。暗色 dim #6C6C6C on surface1 = 3.54 ✓；浅色 dim 调整后 3.11 ✓。

## 4. 测试变更

- `test/theme-quality.js`：Off/正文门禁扩展到 grok-open-day；层级测试扩展为暗色三主题 + 浅色两主题（浅色方向反转）；新增 day 色阶全档可读、OMP 状态行、grok-open 选版色值回归夹具，共 +4 新测试、2 扩展。
- `test/test.js`：遗留断言 mdHeading=cyan 更新为暗色 headingIce / 浅色 cyan（P2 有意变更，非门禁放松）。
- 全量 **169/169**（165 + 4），typecheck、previews --check、git diff --check 通过；before/after open-tui-source.json 一致。

## 5. 逐主题审计与目检

- 审计：grok-open / grok-open-day 各 84 项，grok-build / coding / build-day 各 81 项（text 为终端默认色，跳过），**0 失败**。全局最低：暗色 3.22:1、浅色 3.16:1（均为 rule on surface2，门槛 3:1）。明细见 `after/contrast-<theme>.md`。
- 目检：grok-build-coding session-top 层级正确（标题亮于输出、成功卡退后、用户消息突出、单词反色清晰）；grok-open-day interactive Off→Max 全档可读、选中/搜索正反色清晰。
- 样张：`before/<theme>/` 与 `after/<theme>/` 各 4 张 SVG + png/（含 session-top/bottom）；联合预览 `before/joint/`、`after/joint/`（暗浅两张）。

## 6. 已知限制（更新）

- ~~day thinkingOff 缺口~~ → **已修复**（P2）。
- dim-on-selectedBg 仍为上游共享限制：暗色 ≈2.2:1、浅色 ≈2.9:1，用于选中行前缀/右侧装饰性元数据；dim 属共享 palette，单独为某主题改会破坏家族一致性，记录在案。
- 静态 SVG 不能代替真实终端字体回退/滚动/动画验证（同 A–D）。