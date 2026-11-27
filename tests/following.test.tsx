import assert from "node:assert/strict";
import { test } from "node:test";

import { JSDOM } from "jsdom";
import { act } from "react";

import {
  followedChannelFromStream,
  readFollowedChannels,
} from "@/lib/followed-channels";
import type { Stream } from "@/lib/streams";

const stream: Stream = {
  id: "video",
  platform: "youtube",
  channel: "UCAbCdEf123",
  channelName: "Meu canal",
  channelAvatar: "https://example.com/avatar.jpg",
  title: "Ao vivo",
  category: "outras",
  categoryLabel: "Outra categoria",
  language: "pt",
  viewers: 10,
  startedAt: "2026-11-27T12:00:00Z",
  thumbnail: "/images/stream-unavailable.svg",
  verified: false,
};

test("legacy favorites survive the storage migration without losing their identities", () => {
  const channels = readFollowedChannels(
    JSON.stringify([
      "kick:Titanloloficial",
      "twitch:Canal",
      "kick:titanloloficial",
    ]),
  );
  assert.deepEqual(
    channels.map((channel) => channel.key),
    ["kick:titanloloficial", "twitch:canal"],
  );
  assert.deepEqual(readFollowedChannels("invalid json"), []);
  assert.deepEqual(
    readFollowedChannels(
      JSON.stringify([null, "invalid:channel", "kick:../../other"]),
    ),
    [],
  );
});

test("new records preserve YouTube ID capitalization, display name and avatar", () => {
  const record = followedChannelFromStream(stream);
  const channels = readFollowedChannels(JSON.stringify([record]));
  assert.equal(channels[0].channel, "UCAbCdEf123");
  assert.equal(channels[0].name, "Meu canal");
  assert.equal(channels[0].avatar, stream.channelAvatar);
});

test("Follow updates every button immediately, survives remounts and can be removed", async (t) => {
  const dom = new JSDOM(
    "<!doctype html><html><body><div id='root'></div></body></html>",
    { url: "http://localhost:3000" },
  );
  const originals = new Map<string, PropertyDescriptor | undefined>();
  for (const [key, value] of Object.entries({
    window: dom.window,
    document: dom.window.document,
    navigator: dom.window.navigator,
    HTMLElement: dom.window.HTMLElement,
    Event: dom.window.Event,
    localStorage: dom.window.localStorage,
    IS_REACT_ACT_ENVIRONMENT: true,
  })) {
    originals.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
    Object.defineProperty(globalThis, key, {
      configurable: true,
      writable: true,
      value,
    });
  }
  const { createRoot } = await import("react-dom/client");
  const { FollowButton } = await import("@/components/following");
  const root = createRoot(dom.window.document.getElementById("root")!);
  t.after(async () => {
    await act(async () => root.unmount());
    dom.window.close();
    for (const [key, descriptor] of originals) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else Reflect.deleteProperty(globalThis, key);
    }
  });
  await act(async () =>
    root.render(
      <>
        <FollowButton stream={stream} />
        <FollowButton stream={stream} />
      </>,
    ),
  );
  await act(async () =>
    dom.window.document.querySelector<HTMLButtonElement>("button")!.click(),
  );
  assert.equal(
    dom.window.document.querySelectorAll('button[aria-pressed="true"]').length,
    2,
  );
  const saved = readFollowedChannels(
    dom.window.localStorage.getItem("streamix:following:v1")!,
  );
  assert.equal(saved[0].channel, "UCAbCdEf123");
  await act(async () =>
    root.render(<FollowButton key="remounted" stream={stream} />),
  );
  assert.equal(
    dom.window.document.querySelector("button")?.getAttribute("aria-pressed"),
    "true",
  );
  await act(async () =>
    dom.window.document.querySelector<HTMLButtonElement>("button")!.click(),
  );
  assert.equal(
    dom.window.document.querySelector("button")?.getAttribute("aria-pressed"),
    "false",
  );
  assert.deepEqual(
    readFollowedChannels(
      dom.window.localStorage.getItem("streamix:following:v1")!,
    ),
    [],
  );
});
