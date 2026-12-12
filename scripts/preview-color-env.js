/**
 * preview-color-env.js — preview fidelity shim.
 *
 * Real terminals emit chalk styles (bold tool titles, Markdown bold, inverse
 * diff words). Preview renderers run with piped stdout, where supports-color
 * falls back to level 0 and silently drops those styles. Force truecolor so
 * CLI generation and in-process tests produce identical, terminal-faithful
 * output. Must be imported BEFORE any module that loads chalk.
 */
process.env.FORCE_COLOR = process.env.FORCE_COLOR ?? "3";