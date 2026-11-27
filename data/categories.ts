import "server-only";

import { cacheLife } from "next/cache";

import { getKickCategories } from "@/data/providers/kick";
import { getTwitchCategories } from "@/data/providers/twitch";
import { categories, categoryIdForName, getCategory } from "@/lib/streams";

export async function getCategories() {
  "use cache";
  cacheLife({ stale: 300, revalidate: 600, expire: 3600 });
  const results = await Promise.allSettled([
    process.env.TWITCH_CLIENT_ID && process.env.TWITCH_CLIENT_SECRET
      ? getTwitchCategories()
      : Promise.resolve([]),
    process.env.KICK_ACCESS_TOKEN ||
    (process.env.KICK_CLIENT_ID && process.env.KICK_CLIENT_SECRET)
      ? getKickCategories()
      : Promise.resolve([]),
  ]);
  const options = new Map(
    categories.map((item) => [item.name.toLowerCase(), getCategory(item.id)]),
  );
  for (const result of results) {
    if (result.status !== "fulfilled") continue;
    for (const name of result.value) {
      if (!options.has(name.toLowerCase()))
        options.set(name.toLowerCase(), getCategory(categoryIdForName(name)));
    }
  }
  return [...options.values()].sort((a, b) =>
    a.name.localeCompare(b.name, "pt-BR"),
  );
}
