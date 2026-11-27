export interface KickPage<T> {
  data: T[];
  pagination?: { next_cursor?: string };
}

export function kickStreamsUrl(categoryIds: number[], language: string) {
  const url = new URL("https://api.kick.com/public/v2/livestreams");
  url.searchParams.set("limit", "1000");
  categoryIds.forEach((id) =>
    url.searchParams.append("category_id", String(id)),
  );
  if (["pt", "en", "es"].includes(language))
    url.searchParams.set("language_code", language);
  return url;
}

export async function readKickPages<T extends { id: string }>(
  initialUrl: URL,
  load: (url: URL) => Promise<KickPage<T>>,
  maxPages = 10,
): Promise<T[]> {
  const items = new Map<string, T>();
  const seen = new Set<string>();
  let cursor: string | undefined;
  for (let page = 0; page < maxPages; page++) {
    const url = new URL(initialUrl);
    if (cursor) url.searchParams.set("cursor", cursor);
    const result = await load(url);
    result.data.forEach((item) => items.set(item.id, item));
    const next = result.pagination?.next_cursor;
    if (!next || seen.has(next)) break;
    seen.add(next);
    cursor = next;
  }
  return [...items.values()];
}
