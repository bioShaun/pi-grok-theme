/**
 * render-grok-open-content.js — targeted content samples for the grok-open companion theme.
 *
 * The regular `npm run previews` covers grok-build-coding / grok-build / grok-build-day only.
 * This entry renders grok-open itself through the SAME real Pi chain used by
 * render-content-preview.js (initTheme + getMarkdownTheme + ToolExecutionComponent +
 * UserMessageComponent + CustomMessageComponent + Markdown + renderDiff + highlightCode +
 * SelectList), with fixed fixtures so before / P0 / after samples stay comparable.
 *
 * Usage: node scripts/render-grok-open-content.js <outDir> [themeName=grok-open] [width=100]
 * Writes: <outDir>/<theme>-session.svg, -answer.svg, -code-diff.svg, -interactive.svg
 */
import "./preview-color-env.js";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  initTheme, getMarkdownTheme, highlightCode, renderDiff,
  ToolExecutionComponent, UserMessageComponent, CustomMessageComponent,
} from "@earendil-works/pi-coding-agent";
import { Markdown, SelectList } from "@earendil-works/pi-tui";
import { loadBundledTheme, toTerminalSvg } from "./render-previews.js";

const ROOT = path.resolve(new URL(".", import.meta.url).pathname, "..");
const outDir = path.resolve(process.argv[2] ?? path.join(ROOT, ".scratch/grok-graphite/artifacts/content"));
const name = process.argv[3] ?? "grok-open";
const width = Number(process.argv[4] ?? 100);
// Child-process-style determinism: freeze the host tool renderer's elapsed-time labels.
Date.now = () => 1700000000000;

// Isolated theme host: Pi's real loader reads themes/ through PI_CODING_AGENT_DIR.
const tmpBase = path.join(ROOT, ".scratch/test-tmp");
fs.mkdirSync(tmpBase, { recursive: true });
const runtime = fs.mkdtempSync(path.join(tmpBase, "grok-open-content-"));
fs.symlinkSync(path.join(ROOT, "themes"), path.join(runtime, "themes"), "dir");
process.env.PI_CODING_AGENT_DIR = runtime;
process.env.COLORTERM = "truecolor";
process.env.TERM = "xterm-256color";

const theme = loadBundledTheme(name);
const json = JSON.parse(fs.readFileSync(path.join(ROOT, "themes", `${name}.json`), "utf8"));
initTheme(name, false);
// initTheme silently falls back on load errors: never publish a mislabeled preview.
assert.equal(getMarkdownTheme().heading("probe"), theme.fg("mdHeading", "probe"));

const cwd = "/workspace/项目/主题适配";
const tui = {
  requestRender() {},
  terminal: { columns: width, rows: 40, write() {}, start() {}, stop() {}, hideCursor() {}, showCursor() {} },
  setShowHardwareCursor() {}, getShowHardwareCursor: () => false,
};
const md = (text) => new Markdown(text, 1, 0, getMarkdownTheme(), { color: (s) => theme.fg("text", s) }).render(width);
const user = (text) => new UserMessageComponent(text, getMarkdownTheme(), 1).render(width);
const ok = (text) => ({ content: [{ type: "text", text }], isError: false });
const err = (text) => ({ content: [{ type: "text", text }], isError: true });
const tool = (toolName, id, args, result) => {
  const component = new ToolExecutionComponent(toolName, id, args, { showImages: false }, undefined, tui, cwd);
  component.markExecutionStarted();
  component.setArgsComplete();
  if (result) component.updateResult(result); // no result => running (toolPendingBg)
  return component.render(width);
};

// --- 1. long session: two user questions, 12 mixed tools (running / success / failure) ---
const editDiff = [
  " 1 import { overlayCoding } from \"./overlay-coding.js\";",
  "-2 const title = \"#9A9A9A\";",
  "+2 const title = \"#D0D4DC\";",
  " 3 export const overlayOpen = companionOverlay(overlayCoding);",
].join("\n");
const session = [
  { caption: `${name} — long session / user question 1`, lines: user("帮我检查主题适配：先读 scripts/theme-src/overlay-open.js，再跑构建和测试，失败的地方标出来。") },
  { caption: "assistant reply (short)", lines: md("好的，我先读取源文件，再依次执行构建、检索与测试。") },
  { caption: "read — success", lines: tool("read", "t01", { path: "scripts/theme-src/overlay-open.js" }, ok("export function companionOverlay(base, name, varsExtra, effort) {\n  return { ...base, name, varsExtra: { ...base.varsExtra, ...varsExtra } };\n}")) },
  { caption: "bash — success", lines: tool("bash", "t02", { command: "npm run build:themes" }, ok("Wrote 5 Pi themes + 3 omp themes")) },
  { caption: "grep — success", lines: tool("grep", "t03", { pattern: "companionOverlay", path: "scripts" }, ok("scripts/theme-src/overlay-open.js:7:export function companionOverlay(\nscripts/theme-src/overlay-open.js:26:export const overlayOpen = companionOverlay(")) },
  { caption: "edit — success with word-level diff", lines: tool("edit", "t04", { path: "scripts/theme-src/overlay-open.js", oldText: "const title = \"#9A9A9A\";", newText: "const title = \"#D0D4DC\";" }, { ...ok("Applied 1 edit."), details: { diff: editDiff } }) },
  { caption: "bash — FAILURE", lines: tool("bash", "t05", { command: "npm run missing" }, err("Missing script: missing\nCheck the package scripts and try again.")) },
  { caption: "read — FAILURE (Chinese path)", lines: tool("read", "t06", { path: "/project/示例/result/summary.xlsx" }, err("ENOENT: no such file or directory, open '/project/示例/result/summary.xlsx'")) },
  { caption: "grep — running", lines: tool("grep", "t07", { pattern: "toolTitle", path: "themes" }, undefined) },
  { caption: "bash — running", lines: tool("bash", "t08", { command: "node --test test/theme-quality.js" }, undefined) },
  { caption: "edit — success (docs)", lines: tool("edit", "t09", { path: "docs/open-tui.md", oldText: "0.3.10", newText: "0.4.10" }, { ...ok("Applied 1 edit."), details: { diff: " 1 # pi-open-tui 配合模式\n-2 版本 0.3.10\n+2 版本 0.4.10\n 3 联合预览" } }) },
  { caption: "read — success", lines: tool("read", "t10", { path: "test/theme-quality.js" }, ok("test(\"contrast gates: tool box text and diff colors\", () => {\n  const min = 4.5;\n});")) },
  { caption: "grep — success", lines: tool("grep", "t11", { pattern: "thinkingOff", path: "scripts" }, ok("scripts/theme-src/overlay-coding.js:70:    thinkingOff: \"borderMuted\",")) },
  { caption: "bash — success", lines: tool("bash", "t12", { command: "git status --short" }, ok(" M scripts/theme-src/overlay-open.js")) },
  { caption: "custom message (extension)", lines: new CustomMessageComponent({ customType: "workflow", content: "Build / Verify 阶段完成，等待视觉选版。" }, undefined, getMarkdownTheme(), 1).render(width) },
  { caption: "long session / user question 2 (most recent)", lines: user("刚才哪一步失败了？把失败的命令和原因列出来，再告诉我下一步怎么修。") },
  { caption: "assistant reply — failure summary", lines: md("失败了两步：\n\n- `npm run missing` — 脚本不存在，改用 `npm run build:themes`。\n- 读取 `/project/示例/result/summary.xlsx` — 文件不存在（ENOENT）。\n\n运行中的 `node --test test/theme-quality.js` 结束后我再汇总。") },
];

// --- 2. Chinese answer: heading / list / link / quote / table / inline code ---
const answer = [
  { caption: `${name} — Chinese answer with paths, commands, links and table`, lines: md([
    "## 主题适配结论",
    "",
    "正文保持 `#E1E1E1`，**关键结论**加粗。路径 `/project/示例/result/summary.xlsx` 与命令 `npm run build:themes` 都应一眼可辨。",
    "",
    "- 列表项一：检查 [联合预览](https://example.invalid/previews)",
    "- 列表项二：运行 `node --test test/theme-quality.js`",
    "",
    "> 引用：结构线降噪，颜色留给语义。",
    "",
    "| 项目 | 状态 | 说明 |",
    "| --- | --- | --- |",
    "| 构建 | 通过 | `npm run build:themes` |",
    "| 测试 | 通过 | 对比度门禁 ≥ 4.5:1 |",
  ].join("\n")) },
];

// --- 3. code & diff: Python / TypeScript / Shell fences + multi-hunk diff ---
const codeDiff = [
  { caption: `${name} — Python / TypeScript / Shell via real Markdown fences`, lines: md([
    "```python",
    "def contrast(fg: str, bg: str) -> float:",
    "    # 计算 WCAG 对比度",
    "    l1, l2 = luminance(fg), luminance(bg)",
    "    return (max(l1, l2) + 0.05) / (min(l1, l2) + 0.05)",
    "```",
    "",
    "```typescript",
    "export function companionOverlay(base: ThemeOverlay, name: string): ThemeOverlay {",
    "  const vars = { ...base.varsExtra, toolTitle: \"#D0D4DC\" }; // 注释不抢眼",
    "  return { ...base, name, varsExtra: vars };",
    "}",
    "```",
    "",
    "```shell",
    "npm run build:themes && node --test test/theme-quality.js",
    "git diff --check  # 检查空白错误",
    "```",
  ].join("\n")) },
  { caption: "renderDiff — multi-line adds/removes, context, word-level inverse", lines: renderDiff([
    " 1 import fs from \"node:fs\";",
    "-2 const tick = 250;",
    "+2 const tick = 1000;",
    " 3 render(mode, tick);",
    " 4",
    "-5 // old comment",
    "-6 const legacy = true;",
    "+5 // 中文注释：结构线降噪",
    "+6 const legacy = false;",
    "+7 export default tick;",
    " 8 cleanup();",
  ].join("\n")).split("\n") },
];
assert.ok(highlightCode("const x = 1;", "typescript").length);

// --- 4. interactive states: selection, search pair, thinking ramp on three surfaces ---
const select = new SelectList([
  { value: "footer", label: "Footer", description: "Metadata and activity" },
  { value: "header", label: "Header", description: "Compact or boxed" },
  { value: "motion", label: "Motion", description: "Normal or quiet" },
], 3, {
  selectedPrefix: (s) => theme.fg("accent", s),
  selectedText: (s) => theme.fg("accent", s),
  description: (s) => theme.fg("muted", s),
  scrollInfo: (s) => theme.fg("muted", s),
  noMatch: (s) => theme.fg("muted", s),
});
select.setFilter("Header");
// Search styling compositions copied verbatim from pi-coding-agent interactive-mode.js
// (searchMatchStyle / searchCurrentMatchStyle) — the real fullscreen-search paint pipeline.
const searchMatch = (text) => theme.underline(theme.bg("searchMatchBg", theme.fg("searchMatchText", text)));
const searchCurrent = (text) => theme.bold(theme.inverse(theme.bg("searchMatchBg", theme.fg("searchMatchText", text))));
// selectedBg composition from session-selector.js: theme.bg("selectedBg", line).
const selectedLine = theme.bg("selectedBg", theme.fg("text", " 选中项：selectedBg 蓝调底（SessionSelector 同款绘制） "));
const rampTokens = ["thinkingOff", "thinkingMinimal", "thinkingLow", "thinkingMedium", "thinkingHigh", "thinkingXhigh", "thinkingMax"];
const rampLabels = ["off", "minimal", "low", "medium", "high", "xhigh", "max"];
const surfaceBg = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `\x1b[48;2;${r};${g};${b}m`;
};
const rampLines = [];
for (const surface of ["terminalBg", "surface1", "surface2"]) {
  const bgAnsi = surfaceBg(json.vars[surface]);
  rampLines.push(`${bgAnsi}${theme.fg("muted", ` ${surface} ${json.vars[surface]} `)}\x1b[0m`);
  rampTokens.forEach((token, i) => {
    // open-tui paints the effort label as text (footer) and the editor rail with the same token.
    rampLines.push(`${bgAnsi} ${theme.fg(token, `${rampLabels[i].padEnd(8)} 等级文字 `)}${theme.fg(token, "─".repeat(24))} \x1b[0m`);
  });
}
const interactive = [
  { caption: `${name} — filtered selection (real SelectList)`, lines: select.render(width) },
  { caption: "selectedBg surface", lines: [selectedLine] },
  { caption: "search hits — normal (underline) vs current (inverse bold)", lines: [
    `在长会话中搜索：${searchMatch("主题")}适配与${searchMatch("主题")}配色，当前命中 ${searchCurrent("适配")} 反色加粗。`,
  ] },
  { caption: "thinking ramp Off→Max on terminalBg / surface1 / surface2 (text + rail)", lines: rampLines },
];

fs.mkdirSync(outDir, { recursive: true });
const groups = { session, answer, "code-diff": codeDiff, interactive };
const written = [];
for (const [suffix, sections] of Object.entries(groups)) {
  const file = path.join(outDir, `${name}-${suffix}.svg`);
  fs.writeFileSync(file, toTerminalSvg({ background: json.vars.terminalBg, foreground: json.vars.fg, sections }));
  written.push(path.relative(ROOT, file));
}
fs.rmSync(runtime, { recursive: true, force: true });
console.log(`wrote ${written.length} content samples:\n  ${written.join("\n  ")}`);