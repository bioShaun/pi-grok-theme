# pi-grok-build ⚡

A terminal-native workspace theme and UI extension for [Pi Coding Agent](https://github.com/earendil-works/pi), inspired by xAI Grok Build. Ships five themes for Pi's color layer, an optional header/footer chrome extension, and workflow guidelines.

[Previews](#previews) • [Installation](#installation) • [Themes](#themes) • [Companion mode](#companion-mode-pi-open-tui) • [Commands](#commands) • [Development](#development) • [简体中文](README.zh-CN.md)

---

## Previews

| Theme | Chrome | Content (real Pi Markdown, syntax, tool, diff) |
|---|---|---|
| `grok-build-coding` | ![grok-build-coding chrome](docs/previews/grok-build-coding.svg) | ![grok-build-coding content](docs/previews/grok-build-coding-content.svg) |
| `grok-build` | ![grok-build chrome](docs/previews/grok-build.svg) | ![grok-build content](docs/previews/grok-build-content.svg) |
| `grok-build-day` | ![grok-build-day chrome](docs/previews/grok-build-day.svg) | ![grok-build-day content](docs/previews/grok-build-day-content.svg) |

`npm run previews` renders these from the real code path (bundled theme JSON → genuine Pi `Theme` instances → real renderers → ANSI→SVG), and a release test byte-compares the committed files against a fresh render. They assume a matching terminal background (dark `#0A0A0A`, day `#EEEEEE`) and a monospace font, and verify static rendering only.

---

## What's included

- **Themes** — five JSON themes covering syntax highlighting, Markdown, tool cards, diffs, selection/search and thinking ramps.
- **UI extension** — optional single-line footer, workspace header, OSC 12 cursor sync and working-state indicator, all colored from the active theme's tokens.
- **Workflow guidelines** — [`guidelines.md`](guidelines.md), a Plan → Search → Build → Verify interaction standard.

---

## Installation

```bash
pi install https://github.com/bioShaun/pi-grok-theme   # from GitHub
pi install . -l                                        # from a local clone
```

Or add the repository to `packages` in `~/.pi/agent/settings.json`.

Activate with `/settings` → Theme, with `"theme": "grok-build-coding"` in settings, or with `pi --use-theme grok-build-coding`.

**Oh My Pi (omp):** copy or symlink `themes/omp/*.json` into your omp themes directory. Those files add `pythonMode` and `statusLine*` tokens and are palette exports only — the chrome extension targets Pi.

---

## Themes

| Theme | Best for | Highlights |
|---|---|---|
| **`grok-build-coding`** *(recommended)* | Daily development | Full syntax coloring: lavender keywords, blue functions, cyan types, green strings, orange numbers. |
| **`grok-build`** | Calm, low-noise sessions | Restrained syntax (blue keywords, cyan types, green strings, amber numbers) on the shared Graphite surfaces. |
| **`grok-build-day`** | Daylight and bright environments | Neutral `#EEEEEE` canvas, `#1A1A1A` text, independently tuned light Graphite hierarchy and a fully readable effort ramp. |
| **`grok-open`** | Companion mode, dark | Graphite color layer: titles above output, layered message/tool surfaces, soft pastel syntax and diffs, thinking ramp readable down to Off. |
| **`grok-open-day`** | Companion mode, light | Independently tuned light Graphite hierarchy; every effort step reads as text, Off included. |

All three dark themes (`grok-build`, `grok-build-coding`, `grok-open`) share the Graphite semantic layer: success cards recede below the general surface, running tools stay cold blue, failures dark red, and user messages sit a step brighter than running tools so the latest question is easy to find. Tool titles read above tool output but below body text; selection stays blue and search amber; diff hues are distinct from success/error state colors; and every thinking-ramp step — including Off, which upstream renders as text — clears 4.5:1 on canvas and editor surfaces. Syntax density stays per theme: minimal keeps restrained coloring, coding keeps the full lavender/blue/orange family, and grok-open uses its pastel family.

The two day themes are tuned independently on `#EEEEEE` with the same hierarchy in the light direction (darker = stronger): titles darker than output, success receding lighter, user messages more saturated than running tools, and a fully readable effort ramp including Off. Markdown heading/code/link keep the day cyan/teal/blue identity.

Switch with `/grok theme <name|alias>`; aliases are `coding`, `minimal`, `day`, `open`, `open-day`.

Themes are generated from `scripts/theme-src/` (palettes + overlays). Edit the sources and run `npm run build:themes` — never hand-edit `themes/*.json`.

---

## Companion mode (pi-open-tui)

When an enabled pi-open-tui is detected at session start, it owns the header, footer, editor, working indicator and thinking peek. This package supplies theme colors, cursor color and the terminal title.

**Footer development is frozen** and handed to pi-open-tui. This package no longer develops the footer; the existing standalone Footer code stays in place.

```text
/grok theme open        # or: open-day
/grok open-tui daily    # or: diagnostic
/reload
```

`/grok integration auto|standalone|companion` pins UI ownership for the next reload. Density presets merge only density controls and preserve language, cursor and icon settings. Because open-tui shares thinking tokens between text and editor rails, its rails also get brighter. See [docs/open-tui.md](docs/open-tui.md) for the ownership boundary and joint previews.

---

## Commands

| Command | Purpose |
|---|---|
| `/grok`, `/grok info` | Workspace, model, cursor and theme status |
| `/grok theme [name\|alias]` | List or switch themes |
| `/grok footer [default\|minimal\|full]` | Footer presets (`auto` remains a legacy alias) |
| `/grok footer glyphs [auto\|unicode\|nerd\|ascii]` | Glyph policy |
| `/grok footer sep [dot\|powerline-thin\|slash\|ascii]` | Separator |
| `/grok header [compact\|boxed\|on\|off]` | Optional header (off by default) |
| `/grok motion [normal\|quiet]` | Motion; `quiet` uses a static frame where the host supports it |
| `/grok toggle` | Auto-responsive vs always-compact footer |
| `/grok open-tui [daily\|diagnostic]` | pi-open-tui density preset (reload required) |
| `/grok integration [auto\|standalone\|companion]` | UI ownership for the next reload |

Preferences are written atomically to `pi-grok-theme.json` in the Pi agent directory (`~/.pi/agent`, or `PI_CODING_AGENT_DIR`). A failed save keeps the session change and reports it once.

**Standalone chrome.** The footer is one line: at 80 columns and wider it reserves a stable 24-column activity zone on the right, and narrower layouts drop optional segments by priority (status and model are never dropped). Context shows `⇣48k/200k (24%)`, compacts to `24%`, and escalates tone at 65% / 80% / 90%. Git status is read outside the render path: `git?` means unknown, and counts stay hidden until a successful read. The OSC 12 cursor follows the theme — `#E0AF68` for bundled darks, `#B45309` for day themes.

---

## Workflow guidelines

```bash
cp guidelines.md ~/.pi/agent/AGENTS.md   # global
cp guidelines.md .pi/rules.md            # one project
```

---

## Development

```bash
npm run build:themes   # scripts/theme-src → themes/*.json
npm run previews       # regenerate docs/previews/*.svg
npm test               # unit, regression, theme and preview gates
npm run typecheck
```

`npm test` gates: every theme validates against Pi's theme schema, defines all required and optional tokens, and resolves its var references; WCAG contrast minimums hold for text, alerts, diff colors and companion ramps; committed previews byte-match a fresh render.

---

## Known limitations

- **Prompt arrow (`❯`) cannot be themed.** It would require replacing the whole editor via `ctx.ui.setEditorComponent`.
- **Window title may be overwritten by Pi core.** It returns on the next session start or when the workspace, branch or glyphs change.

---

## License

MIT © [earendil-works](https://github.com/earendil-works)
