import assert from "node:assert/strict";
import { test } from "node:test";

import { kickStreamsUrl, readKickPages } from "@/lib/kick-pagination";
import { categories, categoryIdForName } from "@/lib/streams";

test("Kick GTA names resolve to the shared game without mixing GTA V, VI and editions", () => {
  assert.equal(
    categories.find((item) => item.id === "gta5")?.kickName,
    "Grand Theft Auto V (GTA)",
  );
  assert.equal(
    categories.find((item) => item.id === "gta6")?.kickName,
    "Grand Theft Auto VI (GTA)",
  );
  assert.equal(categoryIdForName("Grand Theft Auto V (GTA)"), "gta5");
  assert.equal(categoryIdForName("Grand Theft Auto VI (GTA)"), "gta6");
  assert.equal(categoryIdForName("Grand Theft Auto V"), "gta5");
  assert.notEqual(
    categoryIdForName("Grand Theft Auto V: Special Edition"),
    "gta5",
  );
});

test("Kick pagination retains category and language filters, deduplicates and follows short pages", async () => {
  const initial = kickStreamsUrl([8], "pt");
  const calls: (string | null)[] = [];
  const items = await readKickPages(initial, async (url) => {
    calls.push(url.searchParams.get("cursor"));
    assert.equal(url.searchParams.get("category_id"), "8");
    assert.equal(url.searchParams.get("language_code"), "pt");
    assert.equal(url.searchParams.get("limit"), "1000");
    return url.searchParams.has("cursor")
      ? {
          data: [{ id: "one" }, { id: "two" }],
          pagination: { next_cursor: "" },
        }
      : { data: [{ id: "one" }], pagination: { next_cursor: "next" } };
  });
  assert.deepEqual(calls, [null, "next"]);
  assert.deepEqual(
    items.map((item) => item.id),
    ["one", "two"],
  );
  assert.equal(initial.searchParams.has("cursor"), false);
  assert.equal(
    kickStreamsUrl([], "todos").searchParams.has("language_code"),
    false,
  );
});

test("Kick pagination stops on repeated cursors and respects the request bound", async () => {
  let calls = 0;
  await readKickPages(kickStreamsUrl([], "todos"), async () => ({
    data: [{ id: String(++calls) }],
    pagination: { next_cursor: "same" },
  }));
  assert.equal(calls, 2);
  calls = 0;
  await readKickPages(
    kickStreamsUrl([], "todos"),
    async () => ({
      data: [{ id: String(++calls) }],
      pagination: { next_cursor: String(calls) },
    }),
    3,
  );
  assert.equal(calls, 3);
});
