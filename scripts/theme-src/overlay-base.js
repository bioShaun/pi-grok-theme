/** @typedef {{ name: string, varsExtra?: Record<string,string>, colors: Record<string,string>, export: Record<string,string> }} ThemeOverlay */

/** @type {ThemeOverlay} */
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
    thinkingText: "muted",

    selectedBg: "selectSurface",
    scrollbarThumb: "border",

    searchMatchBg: "searchSurface",
    searchMatchText: "fg",

    userMessageBg: "userSurface",
    userMessageText: "fg",

    customMessageBg: "surface1",
    customMessageText: "fg",
    customMessageLabel: "amber",

    toolPendingBg: "pendingSurface",
    toolSuccessBg: "surface1",
    toolErrorBg: "errorSurface",

    toolTitle: "blue",
    toolOutput: "fgSecondary",

    mdHeading: "cyan",
    mdLink: "blue",
    mdLinkUrl: "cyan",
    mdCode: "cyan",
    mdCodeBlock: "fg",
    mdCodeBlockBorder: "borderMuted",
    mdQuote: "fgSecondary",
    mdQuoteBorder: "purple",
    mdHr: "borderMuted",
    mdListBullet: "blue",

    toolDiffAdded: "green",
    toolDiffRemoved: "red",
    toolDiffContext: "fgSecondary",

    syntaxComment: "muted",
    syntaxKeyword: "blue",
    syntaxFunction: "fg",
    syntaxVariable: "fg",
    syntaxString: "green",
    syntaxNumber: "amber",
    syntaxType: "cyan",
    syntaxOperator: "fgSecondary",
    syntaxPunctuation: "fgSecondary",

    thinkingOff: "borderMuted",
    thinkingMinimal: "dim",
    thinkingLow: "muted",
    thinkingMedium: "fgSecondary",
    thinkingHigh: "blue",
    thinkingXhigh: "purple",
    thinkingMax: "amber",

    bashMode: "amber",
  },
  export: {
    pageBg: "#0A0A0A",
    cardBg: "#141414",
    infoBg: "#1A1A1A",
  },
};
