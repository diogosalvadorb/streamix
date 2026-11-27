import assert from "node:assert/strict";
import { test } from "node:test";

import {
  clipFilename,
  clipSearchUrl,
  followedClipSearches,
  followedTwitchClipChannels,
  parseClipSearch,
} from "@/lib/clips";
import { readFollowedChannels } from "@/lib/followed-channels";

test("clip sources include only followed Twitch channels and preserve per-channel cursors", () => {
  const followed = readFollowedChannels(
    JSON.stringify([
      "kick:canal",
      "youtube:UC123",
      "twitch:canal",
      "twitch:outro",
    ]),
  );
  const twitch = followedTwitchClipChannels(followed);
  assert.deepEqual(
    twitch.map((channel) => channel.key),
    ["twitch:canal", "twitch:outro"],
  );
  assert.deepEqual(
    followedTwitchClipChannels(followed, "outro").map((channel) => channel.key),
    ["twitch:outro"],
  );
  const searches = followedClipSearches(
    twitch.map((channel) => channel.key),
    "2026-11-01",
    "2026-11-27",
    { canal: "cursor1", outro: "cursor2" },
  );
  assert.deepEqual(
    searches.map((search) => [search.channel, search.cursor]),
    [
      ["canal", "cursor1"],
      ["outro", "cursor2"],
    ],
  );
  for (const keys of [
    ["kick:canal"],
    ["twitch:../../other"],
    Array(11).fill("twitch:canal"),
  ])
    assert.throws(() => followedClipSearches(keys, "2026-11-01", "2026-11-27"));
  assert.throws(() =>
    followedClipSearches(["twitch:canal"], "2026-11-27", "2026-11-01"),
  );
});

test("clip search validates Twitch channels and inclusive UTC date bounds", () => {
  const search = parseClipSearch({
    channel: "https://www.twitch.tv/Canal_123/",
    start: "2026-11-01",
    end: "2026-11-27",
    cursor: "next+page=",
  });
  assert.equal(search.channel, "canal_123");
  const url = clipSearchUrl(search, "123");
  assert.equal(url.searchParams.get("broadcaster_id"), "123");
  assert.equal(url.searchParams.get("started_at"), "2026-11-01T00:00:00Z");
  assert.equal(url.searchParams.get("ended_at"), "2026-11-28T00:00:00.000Z");
  assert.equal(url.searchParams.get("after"), "next+page=");
  assert.equal(url.searchParams.get("first"), "100");
});

test("clip search rejects unrelated URLs, invalid dates, reversed ranges and malformed logins", () => {
  const base = { channel: "canal", start: "2026-11-01", end: "2026-11-27" };
  for (const invalid of [
    { channel: "https://evil.test/canal" },
    { channel: "https://twitch.tv.evil.test/canal" },
    { channel: "../../secret" },
    { start: "2026-02-30" },
    { start: "2026-13-01" },
    { start: "2026-12-01" },
    { cursor: "x".repeat(2049) },
  ])
    assert.throws(() => parseClipSearch({ ...base, ...invalid }));
});

test("clip filenames preserve stable IDs and cannot escape the chosen directory", () => {
  const name = clipFilename({
    id: "../A?B",
    broadcaster_name: "../../CON:Canal",
    created_at: "2026-11-27T00:00:00Z",
  });
  assert.equal(/[\\/:?*.]/.test(name), false);
  assert.ok(name.includes("2026-11-27"));
  assert.equal(
    clipFilename({
      id: "SomeClip",
      broadcaster_name: "Canal",
      created_at: "2026-11-27T00:00:00Z",
    }),
    "Canal-2026-11-27-SomeClip",
  );
});
