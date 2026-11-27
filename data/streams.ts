import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { getCategories } from "@/data/categories";
import { getKickFollowedStreams, getKickStreams } from "@/data/providers/kick";
import { getTwitchStream, getTwitchStreams } from "@/data/providers/twitch";
import { getYoutubeStream, getYoutubeStreams } from "@/data/providers/youtube";
import {
  type Catalog,
  type CategoryId,
  getCategory,
  type Platform,
  type Stream,
} from "@/lib/streams";

export async function getCatalog(
  requestedCategory: string = "valorant",
  requestedLanguage: string = "todos",
): Promise<Catalog> {
  "use cache";
  cacheLife({ stale: 30, revalidate: 60, expire: 180 });
  const category: CategoryId | "todas" =
    requestedCategory === "todas" ? "todas" : getCategory(requestedCategory).id;
  cacheTag(`catalog:${category}`);
  const language = ["pt", "en", "es"].includes(requestedLanguage)
    ? requestedLanguage
    : "todos";
  const updatedAt = new Date().toISOString();
  const providers = [
    {
      platform: "twitch" as const,
      configured: Boolean(
        process.env.TWITCH_CLIENT_ID && process.env.TWITCH_CLIENT_SECRET,
      ),
      load: (id: CategoryId | "todas") => getTwitchStreams(id, language),
    },
    {
      platform: "youtube" as const,
      configured: Boolean(process.env.YOUTUBE_API_KEY),
      load: getYoutubeStreams,
    },
    {
      platform: "kick" as const,
      configured: Boolean(
        process.env.KICK_ACCESS_TOKEN ||
        (process.env.KICK_CLIENT_ID && process.env.KICK_CLIENT_SECRET),
      ),
      load: (id: CategoryId | "todas") => getKickStreams(id, language),
    },
  ];
  const results = await Promise.allSettled(
    providers.map((provider) =>
      provider.configured
        ? provider.load(category)
        : Promise.resolve([] as Stream[]),
    ),
  );
  const streams = results.flatMap((result) =>
    result.status === "fulfilled" ? result.value : [],
  );
  return {
    categories: await getCategories(),
    streams: [
      ...new Map(
        streams.map((stream) => [`${stream.platform}:${stream.id}`, stream]),
      ).values(),
    ],
    sources: providers.map((provider, index) => ({
      platform: provider.platform,
      state: !provider.configured
        ? "unconfigured"
        : results[index].status === "rejected"
          ? "error"
          : "ok",
    })),
    updatedAt,
    limited: true,
  };
}

export async function getStream(
  platform: Platform,
  channel: string,
  category: string,
) {
  const catalog = await getCatalog(category);
  let stream = catalog.streams.find(
    (item) =>
      item.platform === platform &&
      (item.platform === "youtube"
        ? item.id === channel
        : item.channel === channel),
  );
  // A channel opened from a language-filtered catalog may be outside the
  // global sample. Resolve it directly instead of reporting an offline live.
  if (!stream && platform === "twitch") {
    try {
      stream = await getTwitchStream(channel);
    } catch {
      /* Preserve the existing unavailable state. */
    }
  }
  if (!stream && platform === "kick") {
    try {
      stream = (await getKickFollowedStreams([channel]))[0];
    } catch {
      /* Preserve unavailable state. */
    }
  }
  if (!stream && platform === "youtube") {
    try {
      stream = await getYoutubeStream(channel, category);
    } catch {
      /* Preserve unavailable state. */
    }
  }
  return { stream, catalog };
}
