/**
 * Day palette for grok-build-day / grok-open-day, tuned independently on #EEEEEE
 * (P2). Light direction of the Graphite semantic layer: prominence inverts, so
 * darker = stronger. Titles read darker than output but lighter than body;
 * success recedes LIGHTER than surface1; user questions sit darker and more
 * saturated than running tools; every thinking-ramp step reads as text on
 * terminalBg/surface1/surface2 (Off included — it is a footer label upstream).
 * Markdown heading/code/link hues stay the day identity (cyan/teal/blue) and
 * clear 4.5:1 on the canvas; syntax density stays per-overlay.
 */
export const paletteDay = {
  terminalBg: "#EEEEEE",
  surface1: "#E4E4E4",
  surface2: "#DADADA",
  surface3: "#D0D0D0",

  fg: "#1A1A1A",
  fgSecondary: "#3A3A3A",
  toolAccent: "#4A4A4A", // legacy; overlays now use toolTitleFg / toolOutputFg
  muted: "#585858",
  dim: "#808080", // OMP status-line separator stays >=3:1 on surface1

  border: "#C0C0C0",
  borderMuted: "#D4D4D4",
  rule: "#787878",

  // Graphite reading hierarchy (light direction)
  toolTitleFg: "#303030",    // darker than output, lighter than body #1A1A1A
  toolOutputFg: "#4A4A4A",
  successSurface: "#E9E9E9", // success recedes lighter than surface1
  customSurface: "#E0E0E0",  // extension messages: neutral layer
  userSurface: "#D6DEED",    // user questions: darker, more saturated blue
  pendingSurface: "#E3E8F1", // running: pale cold blue
  errorSurface: "#EDD3D6",   // failure: soft red
  selectSurface: "#D2DCEE",  // accent-on-select clears 4.5:1
  searchSurface: "#F1DDB4",  // amber search pair, both directions >=4.5:1

  // Diff hues distinct from success/error state colors (light equivalents)
  diffAdded: "#236040",
  diffRemoved: "#A03048",
  diffContext: "#4F5866",

  // Thinking ramp: every step reads as TEXT on the light surfaces. Off is the
  // quietest (lightest) readable step; teal→blue→purple→amber carries the signal.
  thinkingBody: "#525C6C",
  rampOff: "#5F5F5F",
  rampMinimal: "#585858",
  rampLow: "#4A4A4A",
  rampMedium: "#0B5A70",
  rampHigh: "#274F9E",
  rampXhigh: "#6D28D9",
  rampMax: "#92400E",

  blue: "#2E5CB8",
  blue1: "#0B5A70",
  cyan: "#0E7490",
  amber: "#92400E",
  purple: "#7C3AED",
  green: "#3F6212",
  red: "#B91C1C",
  orange: "#B83E0B",
};