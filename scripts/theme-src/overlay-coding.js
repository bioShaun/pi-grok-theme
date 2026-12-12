/** @typedef {{ name: string, varsExtra?: Record<string,string>, colors: Record<string,string>, export: Record<string,string> }} ThemeOverlay */

/**
 * grok-build-coding (full syntax density). P2: shares the Graphite semantic layer
 * with grok-build; the lavender/blue/orange syntax family stays local so the
 * minimal↔coding density difference is preserved.
 * @type {ThemeOverlay}
 */
export const overlayCoding = {
  name: "grok-build-coding",
  varsExtra: {
    orange: "#FF9E64",
  },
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

    // Full syntax density: purple keywords, blue functions, orange numbers.
    syntaxComment: "muted",
    syntaxKeyword: "purple",
    syntaxFunction: "blue",
    syntaxVariable: "fgSecondary",
    syntaxString: "green",
    syntaxNumber: "orange",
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