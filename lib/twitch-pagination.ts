import { categories, type CategoryId } from "@/lib/streams";

export interface TwitchPage<T> {
  data: T[];
  pagination?: { cursor?: string };
}

export function twitchStreamsUrl(
  category: CategoryId | "todas",
  language: string,
) {
  const url = new URL("https://api.twitch.tv/helix/streams");
  url.searchParams.set("first", "100");
  categories
    .filter((item) => category === "todas" || item.id === category)
    .forEach((item) => url.searchParams.append("game_id", item.twitchId));
  if (["pt", "en", "es"].includes(language))
    url.searchParams.set("language", language);
  return url;
}

export async function readTwitchPages<T extends { id: string }>(
  initialUrl: URL,
  load: (url: URL) => Promise<TwitchPage<T>>,
  maxPages = 10,
): Promise<T[]> {
  const streams = new Map<string, T>();
  const cursors = new Set<string>();
  let cursor: string | undefined;
  for (let page = 0; page < maxPages; page++) {
    const url = new URL(initialUrl);
    if (cursor) url.searchParams.set("after", cursor);
    const result = await load(url);
    result.data.forEach((stream) => streams.set(stream.id, stream));
    const next = result.pagination?.cursor;
    // Twitch can return fewer than 100 items even when more pages exist.
    if (!next || cursors.has(next)) break;
    cursors.add(next);
    cursor = next;
  }
  return [...streams.values()];
}
