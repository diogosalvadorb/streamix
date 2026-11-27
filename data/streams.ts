import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { getDemoStreams } from "@/data/demo-streams";
import { getKickStreams } from "@/data/providers/kick";
import { getTwitchStreams } from "@/data/providers/twitch";
import { getYoutubeStreams } from "@/data/providers/youtube";
import {
  type Catalog,
  type CategoryId,
  getCategory,
  type Platform,
  platforms,
  type Stream,
} from "@/lib/streams";

export async function getCatalog(
  requestedCategory: string = "valorant",
): Promise<Catalog> {
  "use cache";
  cacheLife({ stale: 30, revalidate: 60, expire: 180 });
  const category: CategoryId | "todas" =
    requestedCategory === "todas" ? "todas" : getCategory(requestedCategory).id;
  cacheTag(`catalog:${category}`);
  const updatedAt = new Date().toISOString();
  if (process.env.STREAMIX_DATA_MODE !== "live") {
    return {
      streams: getDemoStreams(updatedAt),
      sources: platforms.map((platform) => ({ platform, state: "ok" })),
      demo: true,
      updatedAt,
      limited: false,
    };
  }
  const providers = [
    {
      platform: "twitch" as const,
      configured: Boolean(
        process.env.TWITCH_CLIENT_ID && process.env.TWITCH_CLIENT_SECRET,
      ),
      load: getTwitchStreams,
    },
    {
      platform: "youtube" as const,
      configured: Boolean(process.env.YOUTUBE_API_KEY),
      load: getYoutubeStreams,
    },
    {
      platform: "kick" as const,
      configured: Boolean(process.env.KICK_ACCESS_TOKEN),
      load: getKickStreams,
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
    demo: false,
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
  const stream = catalog.streams.find(
    (item) =>
      item.platform === platform &&
      (item.platform === "youtube"
        ? item.id === channel
        : item.channel === channel),
  );
  return { stream, catalog };
}
