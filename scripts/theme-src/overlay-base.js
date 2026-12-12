/** @typedef {{ name: string, varsExtra?: Record<string,string>, colors: Record<string,string>, export: Record<string,string> }} ThemeOverlay */

/**
 * grok-build (minimal). P2: references the shared Graphite semantic layer in
 * palette-dark.js (tool hierarchy, surfaces, md structure, diff, thinking ramp).
 * Restrained syntax density is this theme's identity and stays local.
 * @type {ThemeOverlay}
 */
export const overlayBase = {
  name: "grok-build",
  colors: {
    accent: "blue",

    border: "border",
    borderAccent: "blue",
    borderMuted: "borderMuted",

    success: "green",
    error: "red",
    warning: "amber",

    muted: "muted",
    dim: "dim",
    text: "",
    thinkingText: "thinkingBody",

    selectedBg: "selectSurface",
    scrollbarThumb: "rule",

    searchMatchBg: "searchSurface",
    searchMatchText: "amber",

    userMessageBg: "userSurface",
    userMessageText: "fg",

    customMessageBg: "customSurface",
    customMessageText: "fg",
    customMessageLabel: "amber",

    toolPendingBg: "pendingSurface",
    toolSuccessBg: "successSurface",
    toolErrorBg: "errorSurface",

    toolTitle: "toolTitleFg",
    toolOutput: "toolOutputFg",

    mdHeading: "headingIce",
    mdLink: "linkBlue",
    mdLinkUrl: "muted",
    mdCode: "codeMint",
    mdCodeBlock: "fg",
    mdCodeBlockBorder: "rule",
    mdQuote: "quoteFg",
    mdQuoteBorder: "quoteRule",
    mdHr: "rule",
    mdListBullet: "listBulletFg",

    toolDiffAdded: "diffAdded",
    toolDiffRemoved: "diffRemoved",
    toolDiffContext: "diffContext",

    // Minimal syntax density: blue keywords, body-color functions, amber numbers.
    syntaxComment: "muted",
    syntaxKeyword: "blue",
    syntaxFunction: "fg",
    syntaxVariable: "fgSecondary",
    syntaxString: "green",
    syntaxNumber: "amber",
    syntaxType: "cyan",
    syntaxOperator: "fgSecondary",
    syntaxPunctuation: "fgSecondary",

    thinkingOff: "rampOff",
    thinkingMinimal: "rampMinimal",
    thinkingLow: "rampLow",
    thinkingMedium: "rampMedium",
    thinkingHigh: "rampHigh",
    thinkingXhigh: "rampXhigh",
    thinkingMax: "rampMax",

    bashMode: "amber",
  },
  export: {
    pageBg: "#0A0A0A",
    cardBg: "#141414",
    infoBg: "#1A1A1A",
  },
};