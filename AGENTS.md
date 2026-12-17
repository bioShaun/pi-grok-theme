## Agent skills

### Issue tracker

Issues and specs are tracked as local Markdown files under `.scratch/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Use the five canonical triage roles with their default names. See `docs/agents/triage-labels.md`.

### Domain docs

This is a single-context repository. See `docs/agents/domain.md`.

### Chrome ownership (avoid duplicate work)

In companion mode, pi-open-tui owns Header/Footer/editor/working state. This repo's visual work targets the Pi core color layer (theme tokens: syntax, Markdown, tool surfaces, diff, selection/search, thinking ramp). Do not rebuild footer/header chrome for companion mode. Footer development is frozen and handed to pi-open-tui; do not develop the footer in this repo. The existing standalone Footer code stays in place. Themes are generated from `scripts/theme-src/` — never hand-edit `themes/*.json`. See `docs/open-tui.md` §分工边界与优化方向.
