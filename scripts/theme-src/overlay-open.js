import { overlayCoding } from "./overlay-coding.js";
import { overlayDay } from "./overlay-day.js";

// P2: the stable Graphite semantic layer (tool hierarchy, layered surfaces,
// selection/search, md structure, diff≠state, readable thinking ramp) now lives
// in the shared palettes and base overlays. Companion instances only add `text`
// and their own vars; pi-open-tui paints effort labels AND the editor rail with
// thinking* tokens, and the shared ramps already clear 4.5:1 on
// terminalBg/surface1/surface2 (dark) and the light surfaces (day).
export function companionOverlay(base, name, varsExtra) {
  return {
    ...base,
    name,
    varsExtra: { ...base.varsExtra, ...varsExtra },
    colors: {
      ...base.colors,
      text: "fg",
    },
  };
}

// grok-open keeps its own pastel syntax family (Graphite P1). Everything else is
// inherited from the shared semantic layer, so the user-selected Graphite result
// is unchanged token-for-token (guarded by test/fixtures/grok-open-graphite-colors.json).
const graphiteSyntaxVars = {
  syntaxKeywordLavender: "#B8A7F5",
  syntaxFunctionBlue: "#82ADFF",
  syntaxTypeCyan: "#7ED4DD",
  syntaxStringGreen: "#A4D4A2",
  syntaxNumberPeach: "#EFB584",
  syntaxVariableFg: "#D3D7DF",
  syntaxOperatorGray: "#A8B1C2",
  syntaxPunctuationGray: "#919AAA",
  syntaxCommentGray: "#8993A3",
};

const graphiteSyntaxColors = {
  syntaxKeyword: "syntaxKeywordLavender",
  syntaxFunction: "syntaxFunctionBlue",
  syntaxType: "syntaxTypeCyan",
  syntaxString: "syntaxStringGreen",
  syntaxNumber: "syntaxNumberPeach",
  syntaxVariable: "syntaxVariableFg",
  syntaxOperator: "syntaxOperatorGray",
  syntaxPunctuation: "syntaxPunctuationGray",
  syntaxComment: "syntaxCommentGray",
};

const overlayOpenBase = companionOverlay(overlayCoding, "grok-open", graphiteSyntaxVars);

export const overlayOpen = {
  ...overlayOpenBase,
  colors: { ...overlayOpenBase.colors, ...graphiteSyntaxColors },
};

// Light companion: the day ramp and surfaces are tuned independently on #EEEEEE
// in palette-day.js / overlay-day.js (P2); no extra overrides needed here.
export const overlayOpenDay = companionOverlay(overlayDay, "grok-open-day");