import { overlayCoding } from "./overlay-coding.js";
import { overlayDay } from "./overlay-day.js";

// open-tui uses thinking tokens for footer text AND the editor rail.
// Every ramp step must stay >=4.5:1 on terminalBg/surface1/surface2
// (theme-quality gate), so the day ramp uses darker effort hues.
export function companionOverlay(base, name, varsExtra, effort) {
  return {
    ...base,
    name,
    varsExtra: { ...base.varsExtra, ...varsExtra },
    colors: {
      ...base.colors,
      text: "fg",
      thinkingText: "muted",
      thinkingMinimal: "muted",
      thinkingLow: "fgSecondary",
      thinkingMedium: effort.medium,
      thinkingHigh: effort.high,
      thinkingXhigh: effort.xhigh,
      thinkingMax: "amber",
    },
  };
}

export const overlayOpen = companionOverlay(overlayCoding, "grok-open", {}, {
  medium: "cyan",
  high: "blue",
  xhigh: "purple",
});

export const overlayOpenDay = companionOverlay(overlayDay, "grok-open-day", {
  effortMedium: "#0B5A70",
  effortHigh: "#274F9E",
  effortXhigh: "#6D28D9",
}, {
  medium: "effortMedium",
  high: "effortHigh",
  xhigh: "effortXhigh",
});