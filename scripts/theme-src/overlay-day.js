/** @typedef {{ name: string, varsExtra?: Record<string,string>, colors: Record<string,string>, export: Record<string,string> }} ThemeOverlay */

/**
 * grok-build-day. P2: references the independently tuned light semantic layer in
 * palette-day.js (tool hierarchy, surfaces, diff≠state, readable thinking ramp).
 * Markdown heading/code/link keep the day hues (cyan/teal/blue); full syntax
 * density stays local. grok-open-day inherits this via companionOverlay().
 * @type {ThemeOverlay}
 */
export const overlayDay = {
  name: "grok-build-day",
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

    mdHeading: "cyan",
    mdLink: "blue",
    mdLinkUrl: "muted",
    mdCode: "blue1",
    mdCodeBlock: "fg",
    mdCodeBlockBorder: "rule",
    mdQuote: "fgSecondary",
    mdQuoteBorder: "muted",
    mdHr: "rule",
    mdListBullet: "muted",

    toolDiffAdded: "diffAdded",
    toolDiffRemoved: "diffRemoved",
    toolDiffContext: "diffContext",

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
    pageBg: "#EEEEEE",
    cardBg: "#E4E4E4",
    infoBg: "#DADADA",
  },
};