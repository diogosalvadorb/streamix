import assert from "node:assert/strict";
import { test } from "node:test";

import { readTwitchPages, twitchStreamsUrl } from "@/lib/twitch-pagination";

test("Twitch receives game and language before selecting popular streams", () => {
  const url = twitchStreamsUrl("valorant", "pt");
  assert.equal(url.searchParams.get("game_id"), "516575");
  assert.equal(url.searchParams.get("language"), "pt");
  assert.equal(url.searchParams.get("first"), "100");
  assert.equal(
    twitchStreamsUrl("todas", "todos").searchParams.getAll("game_id").length,
    4,
  );
  assert.equal(
    twitchStreamsUrl("valorant", "outros").searchParams.has("language"),
    false,
  );
});

test("pagination follows cursors even after a short page, preserves filters and removes duplicate live IDs", async () => {
  const initial = twitchStreamsUrl("valorant", "pt");
  const calls: (string | null)[] = [];
  const result = await readTwitchPages(initial, async (url) => {
    calls.push(url.searchParams.get("after"));
    assert.equal(url.searchParams.get("language"), "pt");
    assert.equal(url.searchParams.get("game_id"), "516575");
    return url.searchParams.has("after")
      ? { data: [{ id: "1" }, { id: "2" }], pagination: {} }
      : { data: [{ id: "1" }], pagination: { cursor: "next-page" } };
  });
  assert.deepEqual(calls, [null, "next-page"]);
  assert.deepEqual(
    result.map((item) => item.id),
    ["1", "2"],
  );
  assert.equal(initial.searchParams.has("after"), false);
});

test("pagination is bounded and repeated cursors cannot create an infinite loop", async () => {
  let calls = 0;
  await readTwitchPages(
    twitchStreamsUrl("valorant", "pt"),
    async () => ({
      data: [{ id: String(++calls) }],
      pagination: { cursor: String(calls) },
    }),
    3,
  );
  assert.equal(calls, 3);
  calls = 0;
  await readTwitchPages(twitchStreamsUrl("valorant", "pt"), async () => {
    calls++;
    return { data: [{ id: "1" }], pagination: { cursor: "repeated" } };
  });
  assert.equal(calls, 2);
});
