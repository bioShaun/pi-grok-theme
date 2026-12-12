/**
 * Shared dark palette for grok-build / grok-build-coding / grok-open.
 *
 * P2 (Graphite extraction): the stable semantic layer — tool hierarchy, layered
 * surfaces, selection/search, diff≠state hues, readable thinking ramp and neutral
 * Markdown structure — lives here so every dark theme shares the same reading
 * hierarchy. Syntax hues stay per-overlay to preserve the minimal↔coding density
 * difference; `orange` remains coding-only. Values match the user-selected
 * grok-open Graphite result (test/fixtures/grok-open-graphite-colors.json).
 */
export const paletteDark = {
  terminalBg: "#0A0A0A",
  surface1: "#141414",
  surface2: "#1A1A1A",
  surface3: "#242424",

  fg: "#E1E1E1",
  fgSecondary: "#C8C8C8",
  toolAccent: "#9A9A9A", // legacy; overlays now use toolTitleFg / toolOutputFg
  muted: "#909090",
  dim: "#6C6C6C",

  border: "#414141",
  borderMuted: "#2C2C2C",
  rule: "#6A6A6A",

  // Graphite reading hierarchy
  toolTitleFg: "#D0D4DC",    // titles read above output, below body #E1E1E1
  toolOutputFg: "#ADB3BE",
  successSurface: "#121314", // success recedes below surface1
  customSurface: "#18191B",  // extension messages: neutral layer
  userSurface: "#1C2538",    // user questions: brighter cold blue
  pendingSurface: "#151D2B", // running: cold blue
  errorSurface: "#301A20",   // failure: dark red
  selectSurface: "#283A57",  // accent-on-select clears 4.5:1
  searchSurface: "#443316",  // amber search pair, both directions >=4.5:1

  // Markdown structure: neutral rails; color reserved for heading / code / link
  headingIce: "#A9C7FF",
  codeMint: "#75C9C3",
  linkBlue: "#82ADFF",
  quoteFg: "#ABB3C0",
  quoteRule: "#727D90",
  listBulletFg: "#8591A6",

  // Diff hues stay distinct from success/error state colors
  diffAdded: "#86D6A0",
  diffRemoved: "#F08E98",
  diffContext: "#8892A2",

  // Thinking ramp: every step reads as TEXT on terminalBg/surface1/surface2
  // (pi-open-tui paints effort labels and the editor rail with these tokens).
  // Off is the quietest readable step; cyan→blue→purple→amber carries the signal.
  thinkingBody: "#919BAE",
  rampOff: "#8C8C8C",
  rampMinimal: "#939CAA",
  rampLow: "#B4BFCE",
  rampMedium: "#75C9DB",
  rampHigh: "#82ADFF",
  rampXhigh: "#B69AF5",
  rampMax: "#F0BA70",

  blue: "#7AA2F7",
  blue1: "#3A95AB",
  cyan: "#7DCFFF",
  amber: "#E0AF68",
  purple: "#BB9AF7",
  green: "#9ECE6A",
  red: "#F7768E",
};