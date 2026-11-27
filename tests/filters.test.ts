import assert from "node:assert/strict";
import { test } from "node:test";

import { filtersToQuery, filterStreams, parseFilters } from "@/lib/filters";
import { channelKey, type Stream } from "@/lib/streams";

const now = "2026-11-26T20:00:00.000Z";
const base: Stream = {
  id: "1",
  platform: "twitch",
  channel: "test",
  channelName: "Tático",
  channelAvatar: null,
  title: "Última partida",
  category: "valorant",
  language: "pt-BR",
  viewers: 100,
  startedAt: "2026-11-26T19:45:00.000Z",
  thumbnail: "/images/stream-unavailable.svg",
  verified: false,
};
const streams: Stream[] = [
  base,
  {
    ...base,
    id: "2",
    platform: "youtube",
    viewers: 1000,
    startedAt: "2026-11-26T18:00:00.000Z",
  },
  { ...base, id: "3", platform: "kick", language: "en", viewers: null },
  { ...base, id: "4", category: "minecraft", viewers: 25 },
];

test("dynamic categories survive URL round trips and select only matching lives", () => {
  const filters = parseFilters({
    categoria: "nome:Grand Theft Auto V",
    idioma: "todos",
  });
  assert.equal(filters.category, "nome:Grand Theft Auto V");
  assert.deepEqual(
    parseFilters(
      Object.fromEntries(new URLSearchParams(filtersToQuery(filters))),
    ),
    filters,
  );
  assert.deepEqual(
    filterStreams(
      [base, { ...base, id: "gta", category: "nome:Grand Theft Auto V" }],
      filters,
      now,
    ).map((stream) => stream.id),
    ["gta"],
  );
  assert.equal(
    parseFilters({ categoria: `nome:${"x".repeat(151)}` }).category,
    "valorant",
  );
  assert.equal(parseFilters({ categoria: "nome:\u0000" }).category, "valorant");
});

test("URL filters round trip preserves multi-platform, empty selection and bounds", () => {
  const filters = parseFilters({
    categoria: "minecraft",
    idioma: "todos",
    plataformas: "twitch,kick",
    busca: "squad",
    streamer: "tático",
    min: "10",
    max: "5000",
    inicio: "30",
    ordem: "recentes",
  });
  assert.deepEqual(
    parseFilters(
      Object.fromEntries(new URLSearchParams(filtersToQuery(filters))),
    ),
    filters,
  );
  assert.deepEqual(parseFilters({ plataformas: "" }).platforms, []);
});

test("invalid URL inputs cannot create invalid category, numeric or sort state", () => {
  const filters = parseFilters({
    categoria: "../../secret",
    idioma: "invalid",
    plataformas: "twitch,twitch,unknown",
    min: "-5",
    max: "NaN",
    inicio: "yesterday",
    ordem: "invalid",
    busca: "x".repeat(1000),
  });
  assert.equal(filters.category, "valorant");
  assert.equal(filters.minViewers, "");
  assert.equal(filters.maxViewers, "");
  assert.equal(filters.startedWithin, "");
  assert.equal(filters.sort, "espectadores");
  assert.equal(filters.query.length, 100);
  assert.deepEqual(filters.platforms, ["twitch"]);
});

test("defaults match Portuguese variants and sort known viewers descending", () => {
  assert.deepEqual(
    filterStreams(streams, parseFilters({}), now).map((stream) => stream.id),
    ["2", "1"],
  );
});

test("unknown viewer counts sort last in both popularity orders and fail numeric limits", () => {
  const all = { categoria: "todas", idioma: "todos" };
  assert.equal(filterStreams(streams, parseFilters(all), now).at(-1)?.id, "3");
  assert.deepEqual(
    filterStreams(
      streams,
      parseFilters({ ...all, ordem: "menos-espectadores" }),
      now,
    ).map((stream) => stream.id),
    ["4", "1", "2", "3"],
  );
  assert.deepEqual(
    filterStreams(
      streams,
      parseFilters({ ...all, min: "50", max: "500" }),
      now,
    ).map((stream) => stream.id),
    ["1"],
  );
});

test("search ignores diacritics and matches stream titles, categories and channels", () => {
  assert.equal(
    filterStreams(streams, parseFilters({ busca: "ultima" }), now).length,
    2,
  );
  assert.equal(
    filterStreams(streams, parseFilters({ streamer: "tatico" }), now).length,
    2,
  );
  assert.equal(
    filterStreams(streams, parseFilters({ busca: "inexistente" }), now).length,
    0,
  );
});

test("platform selection, start time and recency combine without mutating the catalog", () => {
  assert.deepEqual(
    filterStreams(
      streams,
      parseFilters({ inicio: "30", plataformas: "twitch,youtube" }),
      now,
    ).map((stream) => stream.id),
    ["1"],
  );
  assert.equal(streams[0].id, "1");
});

test("following identities are platform scoped and stable across capitalization", () => {
  assert.equal(channelKey(base), channelKey({ ...base, channel: "TEST" }));
  assert.notEqual(channelKey(base), channelKey({ ...base, platform: "kick" }));
});

test("followed streams from other games are visible with all categories and searchable by actual game", () => {
  const followed: Stream = {
    ...base,
    category: "outras",
    categoryLabel: "Teamfight Tactics",
  };
  const filters = parseFilters({
    categoria: "todas",
    idioma: "todos",
    busca: "Teamfight",
  });
  assert.equal(filterStreams([followed], filters, now).length, 1);
});
