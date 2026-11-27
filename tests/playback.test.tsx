import assert from "node:assert/strict";
import { test } from "node:test";

import { JSDOM } from "jsdom";
import { act, Activity } from "react";

import type { Stream } from "@/lib/streams";

test("hidden routes stop every platform iframe and returning requires Play again", async (t) => {
  const dom = new JSDOM(
    "<!doctype html><html><body><div id='root'></div></body></html>",
    { url: "http://localhost:3000", pretendToBeVisual: true },
  );
  const globals = {
    window: dom.window,
    document: dom.window.document,
    navigator: dom.window.navigator,
    HTMLElement: dom.window.HTMLElement,
    IS_REACT_ACT_ENVIRONMENT: true,
  };
  const originals = new Map<string, PropertyDescriptor | undefined>();
  for (const [key, value] of Object.entries(globals)) {
    originals.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
    Object.defineProperty(globalThis, key, {
      configurable: true,
      writable: true,
      value,
    });
  }
  Object.defineProperty(dom.window.HTMLElement.prototype, "clientWidth", {
    configurable: true,
    get: () => 800,
  });
  const { createRoot } = await import("react-dom/client");
  const { LivePlayer } =
    await import("@/app/assistir/[plataforma]/[canal]/_components/live-player");
  const root = createRoot(dom.window.document.getElementById("root")!);
  t.after(async () => {
    await act(async () => root.unmount());
    dom.window.close();
    for (const [key, descriptor] of originals) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else Reflect.deleteProperty(globalThis, key);
    }
  });

  for (const platform of ["twitch", "youtube", "kick"] as const) {
    await t.test(platform, async () => {
      const stream: Stream = {
        id: "test-video",
        platform,
        channel: "test-channel",
        channelName: "Canal de teste",
        channelAvatar: null,
        category: "valorant",
        title: "Live",
        language: "pt",
        viewers: 100,
        startedAt: "2026-11-27T12:00:00Z",
        thumbnail: "/images/stream-unavailable.svg",
        verified: false,
      };
      const view = (mode: "visible" | "hidden") => (
        <Activity mode={mode} key={platform}>
          <LivePlayer stream={stream} />
        </Activity>
      );
      await act(async () => root.render(view("visible")));
      const play = dom.window.document.querySelector<HTMLButtonElement>(
        'button[aria-label="Reproduzir transmissão"]',
      );
      assert.ok(play);
      await act(async () => play.click());
      const frame = dom.window.document.querySelector("iframe");
      assert.ok(frame);
      assert.match(frame.src, /^https:\/\//);

      await act(async () => root.render(view("hidden")));
      assert.equal(
        frame.getAttribute("src"),
        "about:blank",
        "the old browsing context must be destroyed, even when its DOM is cached",
      );
      assert.ok(
        [...dom.window.document.querySelectorAll("iframe")].every(
          (node) => !node.src || node.src === "about:blank",
        ),
      );

      await act(async () => root.render(view("visible")));
      assert.equal(
        dom.window.document.querySelector("iframe"),
        null,
        "returning to the route must not resume playback automatically",
      );
      assert.ok(
        dom.window.document.querySelector(
          'button[aria-label="Reproduzir transmissão"]',
        ),
      );
    });
  }
});
