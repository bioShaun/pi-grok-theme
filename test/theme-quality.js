/**
 * theme-quality.js — v0.4 release gate for bundled themes
 *
 * Release-gate checks required by the v0.4 quality baseline:
 * 1. every bundled theme validates against the Pi theme schema
 *    (fixture copied from upstream; see test/fixtures/README.md);
 * 2. every theme explicitly defines ALL required AND optional tokens;
 * 3. variable references resolve to defined `vars` entries;
 * 4. WCAG contrast gates cover primary text, muted text, warnings, errors,
 *    diff colors on their relevant surfaces, structural rules, syntax and
 *    Markdown colors, the search highlight pair and intra-line diff blocks.
 */

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const THEMES_DIR = path.resolve("themes");
const SCHEMA_PATH = path.resolve("test/fixtures/theme-schema.json");
const THEME_FILES = ["grok-build-coding.json", "grok-build.json", "grok-build-day.json", "grok-open.json", "grok-open-day.json"];

const schema = JSON.parse(fs.readFileSync(SCHEMA_PATH, "utf8"));

// ---------------------------------------------------------------------------
// Minimal JSON Schema (draft-07 subset) validator covering the constructs the
// Pi theme schema uses: type, required, properties, additionalProperties,
// pattern, minimum/maximum, oneOf, and local $ref (#/$defs/...).
// ---------------------------------------------------------------------------

function resolveRef(ref) {
  assert.ok(ref.startsWith("#/"), `unsupported non-local ref: ${ref}`);
  let node = schema;
  for (const part of ref.slice(2).split("/")) {
    node = node[part.replace(/~1/g, "/").replace(/~0/g, "~")];
    assert.ok(node !== undefined, `schema ref target missing: ${ref}`);
  }
  return node;
}

function validateAgainstSchema(value, node, errors, where = "(root)") {
  if (node.$ref) {
    return validateAgainstSchema(value, resolveRef(node.$ref), errors, where);
  }
  if (node.oneOf) {
    const attempts = node.oneOf.map((branch) => {
      const branchErrors = [];
      validateAgainstSchema(value, branch, branchErrors, where);
      return branchErrors;
    });
    if (!attempts.some((e) => e.length === 0)) {
      errors.push(`${where}: does not match any oneOf branch (${attempts.map((e) => e.join("; ")).join(" | ")})`);
    }
    return;
  }
  const type = node.type;
  if (type) {
    const actual = Array.isArray(value) ? "array" : value === null ? "null" : typeof value;
    const ok =
      (type === "object" && actual === "object") ||
      (type === "string" && actual === "string") ||
      (type === "integer" && actual === "number" && Number.isInteger(value)) ||
      (type === "number" && actual === "number") ||
      (type === "boolean" && actual === "boolean") ||
      (type === "array" && actual === "array");
    if (!ok) {
      errors.push(`${where}: expected ${type}, got ${actual}`);
      return;
    }
  }
  if (typeof value === "string" && node.pattern) {
    if (!new RegExp(node.pattern).test(value)) {
      errors.push(`${where}: ${JSON.stringify(value)} does not match pattern ${node.pattern}`);
    }
  }
  if (typeof value === "number" && type === "integer") {
    if (node.minimum !== undefined && value < node.minimum) errors.push(`${where}: ${value} < minimum ${node.minimum}`);
    if (node.maximum !== undefined && value > node.maximum) errors.push(`${where}: ${value} > maximum ${node.maximum}`);
  }
  if (type === "object") {
    for (const key of node.required ?? []) {
      if (!(key in value)) errors.push(`${where}: missing required property "${key}"`);
    }
    const props = node.properties ?? {};
    if (node.additionalProperties === false) {
      for (const key of Object.keys(value)) {
        if (!(key in props)) errors.push(`${where}: additional property "${key}" not allowed`);
      }
    }
    for (const [key, sub] of Object.entries(props)) {
      if (key in value) validateAgainstSchema(value[key], sub, errors, `${where}.${key}`);
    }
    if (node.additionalProperties && node.additionalProperties !== false && typeof node.additionalProperties === "object") {
      for (const [key, sub] of Object.entries(value)) {
        if (!(key in props)) validateAgainstSchema(sub, node.additionalProperties, errors, `${where}.${key}`);
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Color helpers
// ---------------------------------------------------------------------------

function hexToRgb(hex) {
  const clean = hex.replace(/^#/, "");
  assert.match(clean, /^[0-9a-fA-F]{6}$/, `not a 6-digit hex color: ${hex}`);
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function relativeLuminance([r, g, b]) {
  const lin = [r, g, b].map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

function contrastRatio(fgHex, bgHex) {
  const l1 = relativeLuminance(hexToRgb(fgHex));
  const l2 = relativeLuminance(hexToRgb(bgHex));
  const [hi, lo] = l1 >= l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}

/** Resolve a colorValue: hex passthrough, var reference, or null when empty (terminal default). */
function resolveColorValue(theme, value) {
  if (typeof value === "number") return null; // 256-color index: contrast not checkable here
  if (value === "" || value === undefined) return null; // terminal default
  if (value.startsWith("#")) return value;
  const resolved = theme.vars?.[value];
  assert.ok(resolved !== undefined, `var reference "${value}" not defined in vars`);
  return resolved;
}

function loadTheme(file) {
  return JSON.parse(fs.readFileSync(path.join(THEMES_DIR, file), "utf8"));
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

test("every bundled theme validates against the Pi theme schema", () => {
  for (const file of THEME_FILES) {
    const theme = loadTheme(file);
    const errors = [];
    validateAgainstSchema(theme, schema, errors, file);
    assert.deepEqual(errors, [], `${file} must satisfy the Pi theme schema`);
  }
});

test("every bundled theme explicitly defines all required and optional tokens", () => {
  const colorTokens = Object.keys(schema.properties.colors.properties);
  assert.ok(colorTokens.length >= 50, `schema exposes the full token set (found ${colorTokens.length})`);
  // Optional-per-schema tokens must still be explicit in bundled themes.
  for (const optional of ["thinkingMax", "scrollbarThumb", "searchMatchBg", "searchMatchText"]) {
    assert.ok(colorTokens.includes(optional), `sanity: ${optional} is part of the schema token set`);
  }

  for (const file of THEME_FILES) {
    const theme = loadTheme(file);
    for (const token of colorTokens) {
      assert.ok(
        Object.prototype.hasOwnProperty.call(theme.colors, token),
        `${file} must explicitly define colors.${token}`,
      );
    }
  }
});

test("every colorValue reference resolves to a defined var or hex", () => {
  for (const file of THEME_FILES) {
    const theme = loadTheme(file);
    const check = (section, value, where) => {
      if (typeof value === "string" && value !== "" && !value.startsWith("#")) {
        assert.ok(
          theme.vars && Object.prototype.hasOwnProperty.call(theme.vars, value),
          `${file}: ${where} references undefined var "${value}"`,
        );
      }
    };
    for (const [token, value] of Object.entries(theme.colors)) {
      check("colors", value, `colors.${token}`);
    }
    for (const [token, value] of Object.entries(theme.export ?? {})) {
      check("export", value, `export.${token}`);
    }
  }
});

test("contrast gates: primary + muted text, warning, error on terminal background", () => {
  // Gates: WCAG AA 4.5:1 for reading text (primary + muted); 3.0:1 for
  // alert/UI colors (warning, error), which render short chrome labels.
  const gates = { primary: 4.5, muted: 4.5, warning: 3.0, error: 3.0 };

  for (const file of THEME_FILES) {
    const theme = loadTheme(file);
    const bg = resolveColorValue(theme, theme.vars.terminalBg);
    assert.ok(bg, `${file}: vars.terminalBg must be a hex color for contrast checks`);

    const primary = resolveColorValue(theme, theme.vars.fg);
    assert.ok(primary, `${file}: vars.fg must be a hex color for contrast checks`);
    const cases = [
      ["primary text", primary, gates.primary],
      ["muted text", resolveColorValue(theme, theme.colors.muted), gates.muted],
      ["warning", resolveColorValue(theme, theme.colors.warning), gates.warning],
      ["error", resolveColorValue(theme, theme.colors.error), gates.error],
    ];
    for (const [label, fg, min] of cases) {
      const ratio = fg ? contrastRatio(fg, bg) : null;
      assert.ok(ratio !== null, `${file}: ${label} must be a checkable hex color`);
      assert.ok(
        ratio >= min,
        `${file}: ${label} contrast ${ratio.toFixed(2)}:1 on ${bg} is below the ${min}:1 gate`,
      );
    }
  }
});

test("contrast gates: tool box text and diff colors on every tool surface", () => {
  const min = 4.5;
  const surfaces = ["toolPendingBg", "toolSuccessBg", "toolErrorBg"];
  const tokens = ["toolTitle", "toolOutput", "toolDiffAdded", "toolDiffRemoved", "toolDiffContext"];

  for (const file of THEME_FILES) {
    const theme = loadTheme(file);
    for (const surfaceToken of surfaces) {
      const surface = resolveColorValue(theme, theme.colors[surfaceToken]);
      assert.ok(surface, `${file}: ${surfaceToken} must be a checkable hex color`);
      for (const token of tokens) {
        const fg = resolveColorValue(theme, theme.colors[token]);
        const ratio = fg ? contrastRatio(fg, surface) : null;
        assert.ok(ratio !== null, `${file}: ${token} must be a checkable hex color`);
        assert.ok(
          ratio >= min,
          `${file}: ${token} contrast ${ratio.toFixed(2)}:1 on ${surface} is below the ${min}:1 gate`,
        );
      }
    }
  }
});

test("contrast gates: structural rules and scrollbar stay visible", () => {
  // Non-text UI (WCAG 1.4.11): markdown rules, code fences and the fullscreen
  // scrollbar thumb must not disappear into the canvas.
  const min = 3.0;
  for (const file of THEME_FILES) {
    const theme = loadTheme(file);
    for (const token of ["mdHr", "mdCodeBlockBorder", "scrollbarThumb"]) {
      const fg = resolveColorValue(theme, theme.colors[token]);
      assert.ok(fg, `${file}: ${token} must be a checkable hex color`);
      for (const surfaceName of ["terminalBg", "surface1", "surface2"]) {
        const surface = resolveColorValue(theme, theme.vars[surfaceName]);
        const ratio = surface ? contrastRatio(fg, surface) : null;
        assert.ok(ratio !== null, `${file}: ${token} on ${surfaceName} must be checkable hex colors`);
        assert.ok(
          ratio >= min,
          `${file}: ${token} contrast ${ratio.toFixed(2)}:1 on ${surface} is below the ${min}:1 gate`,
        );
      }
    }
  }
});

test("contrast gates: syntax and markdown colors on the transcript canvas", () => {
  const min = 4.5;
  const tokens = [
    "syntaxComment", "syntaxKeyword", "syntaxFunction", "syntaxVariable", "syntaxString",
    "syntaxNumber", "syntaxType", "syntaxOperator", "syntaxPunctuation",
    "mdHeading", "mdLink", "mdLinkUrl", "mdCode", "mdCodeBlock", "mdQuote", "mdQuoteBorder", "mdListBullet",
  ];
  for (const file of THEME_FILES) {
    const theme = loadTheme(file);
    const bg = resolveColorValue(theme, theme.vars.terminalBg);
    for (const token of tokens) {
      const fg = resolveColorValue(theme, theme.colors[token]);
      assert.ok(fg, `${file}: ${token} must be a checkable hex color`);
      const ratio = contrastRatio(fg, bg);
      assert.ok(
        ratio >= min,
        `${file}: ${token} contrast ${ratio.toFixed(2)}:1 on ${bg} is below the ${min}:1 gate`,
      );
    }
  }
});

test("contrast gates: search highlight pair reads in both directions", () => {
  // Fullscreen search paints searchMatchText on searchMatchBg and inverts the pair
  // for the current match, so the ratio has to hold both ways.
  const min = 4.5;
  for (const file of THEME_FILES) {
    const theme = loadTheme(file);
    const text = resolveColorValue(theme, theme.colors.searchMatchText);
    const bg = resolveColorValue(theme, theme.colors.searchMatchBg);
    assert.ok(text && bg, `${file}: searchMatchText/searchMatchBg must be checkable hex colors`);
    const ratio = contrastRatio(text, bg);
    assert.ok(
      ratio >= min,
      `${file}: search pair contrast ${ratio.toFixed(2)}:1 is below the ${min}:1 gate`,
    );
  }
});

test("contrast gates: intra-line diff inverse blocks stay readable", () => {
  // renderDiff marks changed words with inverse, which turns the tool-box surface
  // into the text color on top of the added/removed color.
  const min = 4.5;
  for (const file of THEME_FILES) {
    const theme = loadTheme(file);
    for (const [surfaceToken, diffToken] of [["toolSuccessBg", "toolDiffAdded"], ["toolErrorBg", "toolDiffRemoved"]]) {
      const surface = resolveColorValue(theme, theme.colors[surfaceToken]);
      const diff = resolveColorValue(theme, theme.colors[diffToken]);
      const ratio = surface && diff ? contrastRatio(surface, diff) : null;
      assert.ok(ratio !== null, `${file}: ${surfaceToken}/${diffToken} must be checkable hex colors`);
      assert.ok(
        ratio >= min,
        `${file}: inverse diff block ${diffToken} contrast ${ratio.toFixed(2)}:1 is below the ${min}:1 gate`,
      );
    }
  }
});

test("omp themes may contain pythonMode/statusLine* extras; Pi themes must not", () => {
  const ompDir = path.join(THEMES_DIR, "omp");
  assert.ok(fs.existsSync(ompDir), "themes/omp/ must exist after build:themes");
  const ompFiles = fs.readdirSync(ompDir).filter((f) => f.endsWith(".json"));
  assert.equal(ompFiles.length, 3);
  for (const file of THEME_FILES) {
    const pi = loadTheme(file);
    assert.ok(!("pythonMode" in pi.colors));
    assert.ok(!Object.keys(pi.colors).some((k) => k.startsWith("statusLine")));
  }
  for (const file of ompFiles) {
    const omp = JSON.parse(fs.readFileSync(path.join(ompDir, file), "utf8"));
    assert.ok("pythonMode" in omp.colors, `${file} needs pythonMode`);
    assert.ok(
      Object.keys(omp.colors).some((k) => k.startsWith("statusLine")),
      `${file} needs statusLine* keys`,
    );
    for (const [key, value] of Object.entries(omp.colors)) {
      if (value !== "") {
        assert.ok(value in omp.vars, `omp ${file} colors.${key}=${value} missing from vars`);
      }
    }
  }
});

test("day readable secondary text and pressure labels meet the new surface gates", () => {
  const theme = loadTheme("grok-build-day.json");
  for (const background of ["terminalBg", "surface1", "surface2", "surface3"]) {
    assert.ok(contrastRatio(theme.vars.muted, theme.vars[background]) >= 4.5, `muted on ${background}`);
  }
  for (const token of ["accent", "warning", "error", "success"]) {
    assert.ok(contrastRatio(resolveColorValue(theme, theme.colors[token]), theme.vars.terminalBg) >= 4.5, token);
  }
});


test("companion footer text meets 4.5:1 on terminal and editor surfaces", () => {
  for (const file of ["grok-open.json", "grok-open-day.json"]) {
    const theme = loadTheme(file);
    for (const token of ["text", "thinkingMinimal", "thinkingLow", "thinkingMedium", "thinkingHigh", "thinkingXhigh", "thinkingMax"]) {
      for (const surface of ["terminalBg", "surface1", "surface2"]) {
        assert.ok(contrastRatio(resolveColorValue(theme, theme.colors[token]), theme.vars[surface]) >= 4.5, `${file}: ${token} on ${surface}`);
      }
    }
  }
});

test("companion thinkingOff and thinkingText read as text on all companion surfaces", () => {
  // Upstream (pi-open-tui >=0.3.10, verified 0.4.10) paints the effort label with
  // effortColor(): "off"/unknown -> thinkingOff, and the thinking preview body with
  // thinkingText. Both are small text, not decoration, on canvas/editor surfaces.
  // P2: the day instance is gated too (its Off used to be borderMuted, unreadable).
  for (const file of ["grok-open.json", "grok-open-day.json"]) {
    const theme = loadTheme(file);
    for (const token of ["thinkingOff", "thinkingText"]) {
      for (const surface of ["terminalBg", "surface1", "surface2"]) {
        assert.ok(contrastRatio(resolveColorValue(theme, theme.colors[token]), theme.vars[surface]) >= 4.5, `${file}: ${token} on ${surface}`);
      }
    }
  }
});

test("dark themes keep the graphite reading hierarchy (no hex lock-in)", () => {
  // Long-session scanability: titles above output but below body; user questions
  // above running tools; success cards recede; off is the quietest ramp step;
  // diff hues stay distinct from state colors; thinking body differs from comments.
  // P2: the shared semantic layer carries this for every dark theme.
  for (const file of ["grok-build.json", "grok-build-coding.json", "grok-open.json"]) {
    const theme = loadTheme(file);
    const lum = (token) => relativeLuminance(hexToRgb(resolveColorValue(theme, theme.colors[token])));
    const varLum = (name) => relativeLuminance(hexToRgb(theme.vars[name]));
    assert.ok(lum("toolTitle") > lum("toolOutput"), `${file}: tool titles must read above tool output`);
    assert.ok(lum("toolOutput") < varLum("fg"), `${file}: tool output stays below body text`);
    assert.ok(lum("userMessageBg") > lum("toolPendingBg"), `${file}: user questions must separate from running tools`);
    assert.ok(lum("toolSuccessBg") < varLum("surface1"), `${file}: success cards recede below the general surface`);
    assert.ok(lum("thinkingOff") < lum("thinkingMinimal"), `${file}: off is the quietest readable ramp step`);
    assert.notEqual(resolveColorValue(theme, theme.colors.toolDiffAdded), resolveColorValue(theme, theme.colors.success), `${file}: diff added ≠ success state color`);
    assert.notEqual(resolveColorValue(theme, theme.colors.toolDiffRemoved), resolveColorValue(theme, theme.colors.error), `${file}: diff removed ≠ error state color`);
    assert.notEqual(resolveColorValue(theme, theme.colors.thinkingText), resolveColorValue(theme, theme.colors.syntaxComment), `${file}: thinking body ≠ comment color`);
  }
});

test("day thinking ramp reads as text on all light surfaces", () => {
  // P2: independently tuned on #EEEEEE; every effort step (Off included) is a
  // readable footer label on canvas and editor surfaces, not decoration.
  for (const file of ["grok-build-day.json", "grok-open-day.json"]) {
    const theme = loadTheme(file);
    for (const token of ["thinkingOff", "thinkingMinimal", "thinkingLow", "thinkingMedium", "thinkingHigh", "thinkingXhigh", "thinkingMax", "thinkingText"]) {
      for (const surface of ["terminalBg", "surface1", "surface2"]) {
        assert.ok(contrastRatio(resolveColorValue(theme, theme.colors[token]), theme.vars[surface]) >= 4.5, `${file}: ${token} on ${surface}`);
      }
    }
  }
});

test("day themes keep the graphite reading hierarchy (light direction, no hex lock-in)", () => {
  // On a light canvas prominence inverts: darker = stronger. Titles read darker
  // than output but lighter than body; user questions sit darker than running
  // tools; success recedes lighter than the general surface; Off is the lightest
  // (quietest) readable ramp step.
  for (const file of ["grok-build-day.json", "grok-open-day.json"]) {
    const theme = loadTheme(file);
    const lum = (token) => relativeLuminance(hexToRgb(resolveColorValue(theme, theme.colors[token])));
    const varLum = (name) => relativeLuminance(hexToRgb(theme.vars[name]));
    assert.ok(varLum("fg") < lum("toolTitle"), `${file}: body stays the strongest text`);
    assert.ok(lum("toolTitle") < lum("toolOutput"), `${file}: tool titles must read above tool output`);
    assert.ok(lum("userMessageBg") < lum("toolPendingBg"), `${file}: user questions must separate from running tools`);
    assert.ok(lum("toolSuccessBg") > varLum("surface1"), `${file}: success cards recede above the general surface`);
    assert.ok(lum("thinkingOff") > lum("thinkingMinimal"), `${file}: off is the quietest readable ramp step`);
    assert.notEqual(resolveColorValue(theme, theme.colors.toolDiffAdded), resolveColorValue(theme, theme.colors.success), `${file}: diff added ≠ success state color`);
    assert.notEqual(resolveColorValue(theme, theme.colors.toolDiffRemoved), resolveColorValue(theme, theme.colors.error), `${file}: diff removed ≠ error state color`);
    assert.notEqual(resolveColorValue(theme, theme.colors.thinkingText), resolveColorValue(theme, theme.colors.syntaxComment), `${file}: thinking body ≠ comment color`);
  }
});

test("omp status line stays readable on its background", () => {
  // The shell status line paints short chrome labels on statusLineBg; treat them
  // like warning/error chrome (3:1) and the separator as a structural line (3:1).
  const ompDir = path.join(THEMES_DIR, "omp");
  for (const file of fs.readdirSync(ompDir).filter((f) => f.endsWith(".json"))) {
    const omp = JSON.parse(fs.readFileSync(path.join(ompDir, file), "utf8"));
    const bg = resolveColorValue(omp, omp.colors.statusLineBg);
    assert.ok(bg, `${file}: statusLineBg must be checkable`);
    const tokens = ["statusLineSep", "pythonMode", "statusLineModel", "statusLinePath", "statusLineGitClean",
      "statusLineGitDirty", "statusLineContext", "statusLineSpend", "statusLineStaged", "statusLineDirty",
      "statusLineUntracked", "statusLineOutput", "statusLineCost", "statusLineSubagents"];
    for (const token of tokens) {
      const fg = resolveColorValue(omp, omp.colors[token]);
      assert.ok(fg, `${file}: ${token} must be checkable`);
      assert.ok(contrastRatio(fg, bg) >= 3.0, `${file}: ${token} on statusLineBg below 3:1`);
    }
  }
});

test("grok-open resolved colors match the user-selected Graphite snapshot", () => {
  // Regression guard for the visual selection (2026-12-12): shared-palette
  // refactors may rename vars, but every resolved token must stay identical.
  const theme = loadTheme("grok-open.json");
  const expected = JSON.parse(fs.readFileSync(path.resolve("test/fixtures/grok-open-graphite-colors.json"), "utf8"));
  const resolved = {};
  for (const [token, value] of Object.entries(theme.colors)) {
    resolved[token] = value === "" ? null : resolveColorValue(theme, value);
  }
  assert.deepEqual(resolved, expected, "grok-open must keep the selected Graphite colors token-for-token");
});
