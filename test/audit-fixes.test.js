import test from "node:test";
import assert from "node:assert/strict";

import { formatCwd, shortenBranch, renderGrokFooter, DEFAULT_FOOTER_CONFIG, visibleWidth } from "../footer.ts";
import { renderHeader, installHeader } from "../header.ts";
import { WorkingStateController } from "../status.ts";
import registerGrokBuildExtension from "../index.ts";

test("formatCwd preserves root '/' instead of returning empty string", () => {
  assert.equal(formatCwd("/"), "/");
  assert.equal(formatCwd(""), "");

  const compact = renderHeader({ hasUI: true, cwd: "/" }, 80, { style: "compact" });
  assert.ok(compact[0].includes("/"), `compact header should show '/': ${compact[0]}`);

  const boxed = renderHeader({ hasUI: true, cwd: "/" }, 80, { style: "boxed", version: "0.5.0" });
  assert.ok(boxed[1].includes("/"), `boxed header should show '/': ${boxed[1]}`);
});

test("shortenBranch handles zero/tiny widths, ASCII fast path, and CJK graphemes", () => {
  assert.equal(shortenBranch("feat/very-long-branch", 0), "");
  assert.equal(shortenBranch("feat/very-long-branch", 1), "…");
  assert.equal(shortenBranch("feat/very-long-branch", 12), "…long-branch");

  const cjk = "feat/日本語-ブランチ-名前";
  const shortened = shortenBranch(cjk, 12);
  assert.ok(visibleWidth(shortened) <= 12, `width ${visibleWidth(shortened)} > 12`);
  assert.ok(shortened.startsWith("…"));
});

test("renderGrokFooter never overflows or throws RangeError with huge phase timer", () => {
  const status = new WorkingStateController();
  // Force an absurdly long timer (100,000,000+ minutes) so timerWidth >= region (24)
  status.startTurn(0);
  const originalNow = Date.now;
  Date.now = () => 10_000_000_000_000_000;
  try {
    const ctx = {
      hasUI: true,
      cwd: "/tmp/proj",
      model: { name: "sonnet", id: "sonnet", contextWindow: 200000 },
      getContextUsage: () => ({ usedTokens: 1000, contextWindow: 200000, percent: 1 }),
    };
    const lines = renderGrokFooter(ctx, status, 80, undefined, DEFAULT_FOOTER_CONFIG);
    assert.equal(lines.length, 1);
    assert.ok(visibleWidth(lines[0]) <= 80, `width ${visibleWidth(lines[0])} exceeds 80`);
  } finally {
    Date.now = originalNow;
  }
});

test("installHeader caches unchanged renders and invalidates on invalidate()", () => {
  let installedFactory;
  let branch = "main";
  const ctx = {
    hasUI: true,
    cwd: "/tmp/proj",
    model: { name: "sonnet", id: "sonnet" },
    ui: {
      theme: { name: "grok-build" },
      setHeader: (factory) => {
        installedFactory = factory;
      },
    },
  };

  installHeader(ctx, { style: "compact", getGitSnapshot: () => ({ state: "ready", branch }) });
  const component = installedFactory({}, undefined);

  const first = component.render(80);
  const second = component.render(80);
  assert.equal(first, second, "identical inputs return cached array reference");

  branch = "feat/next";
  const third = component.render(80);
  assert.notEqual(third, second, "branch change invalidates cache");

  component.invalidate();
  const fourth = component.render(80);
  assert.notEqual(fourth, third, "explicit invalidate() clears cache");
});

test("renderClock skips redundant normal-mode ticks when label is unchanged (>=10s)", () => {
  const armed = [];
  let seq = 0;
  const listeners = {};
  const requestRenderCalls = [];

  const fakePi = {
    on: (evt, fn) => { listeners[evt] = fn; },
    registerCommand: () => {},
  };
  const fakeCtx = {
    hasUI: true,
    mode: "tui",
    cwd: process.cwd(),
    model: { name: "sonnet", id: "sonnet", contextWindow: 200000 },
    getContextUsage: () => undefined,
    ui: {
      setFooter: (factory) => {
        factory({ requestRender: () => requestRenderCalls.push("tui") }, undefined, {
          onBranchChange: () => {},
          getExtensionStatuses: () => new Map(),
        });
      },
      setHeader: () => {},
      setWorkingMessage: () => {},
      notify: () => {},
    },
  };

  let fakeNow = 100_000;
  const originalNow = Date.now;
  Date.now = () => fakeNow;
  try {
    registerGrokBuildExtension(fakePi, {
      renderClock: {
        setTimer: (cb) => {
          const t = { id: ++seq, cb, unref: () => {} };
          armed.push(t);
          return t;
        },
        clearTimer: (t) => {
          const i = armed.indexOf(t);
          if (i >= 0) armed.splice(i, 1);
        },
      },
    });

    listeners.session_start({}, fakeCtx);
    listeners.message_start({ message: { role: "assistant" } }, fakeCtx);

    // Advance past 10s so formatDuration changes only once per second (12s -> 12s -> 12s -> 13s).
    fakeNow += 12_000;
    const beforeTicks = requestRenderCalls.length;
    armed.pop().cb(); // renders "thinking (12s)"
    assert.equal(requestRenderCalls.length, beforeTicks + 1);

    fakeNow += 250;
    armed.pop().cb(); // still "thinking (12s)" -> skipped!
    fakeNow += 250;
    armed.pop().cb(); // still "thinking (12s)" -> skipped!
    assert.equal(requestRenderCalls.length, beforeTicks + 1, "unchanged timer ticks are skipped");

    fakeNow += 500;
    armed.pop().cb(); // now "thinking (13s)" -> renders!
    assert.equal(requestRenderCalls.length, beforeTicks + 2, "changed timer tick renders");
  } finally {
    Date.now = originalNow;
  }
});

test("message_update does not trigger renderClock when footer is yielded", () => {
  const listeners = {};
  const clockRenders = [];
  let footerDispose;

  const fakePi = {
    on: (evt, fn) => { listeners[evt] = fn; },
    registerCommand: () => {},
  };
  const fakeCtx = {
    hasUI: true,
    mode: "tui",
    cwd: process.cwd(),
    model: { name: "sonnet", id: "sonnet", contextWindow: 200000 },
    getContextUsage: () => undefined,
    ui: {
      setFooter: (factory) => {
        if (factory) {
          const inst = factory({ requestRender: () => {} }, undefined, {
            onBranchChange: () => {},
            getExtensionStatuses: () => new Map(),
          });
          footerDispose = inst.dispose;
        }
      },
      setHeader: () => {},
      setWorkingMessage: () => {},
      notify: () => {},
    },
  };

  registerGrokBuildExtension(fakePi, {
    renderClock: {
      requestRender: () => clockRenders.push("clock"),
    },
  });

  listeners.session_start({}, fakeCtx);
  // Simulate another extension taking over the footer (pi-open-tui / companion mode).
  footerDispose();

  clockRenders.length = 0;
  listeners.message_start({ message: { role: "assistant" } }, fakeCtx);
  for (let i = 0; i < 20; i++) {
    listeners.message_update({ message: { role: "assistant" }, assistantMessageEvent: { type: "text_delta" } }, fakeCtx);
  }
  assert.equal(clockRenders.length, 0, "no per-token renderClock calls when footer is yielded");
});
