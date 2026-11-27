import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { getKickFollowedStreams } from "@/data/providers/kick";
import { getTwitchFollowedStreams } from "@/data/providers/twitch";
import { getYoutubeFollowedStreams } from "@/data/providers/youtube";
import { parseFollowedChannel } from "@/lib/followed-channels";
import { type Catalog, platforms, type Stream } from "@/lib/streams";

export async function getFollowedCatalog(keys: string[]): Promise<Catalog> {
  "use cache";
  cacheLife({ stale: 0, revalidate: 60, expire: 180 });
  cacheTag("followed-catalog");
  const channels = keys
    .map(parseFollowedChannel)
    .filter((channel) => channel !== null);
  const sources = platforms.filter((platform) =>
    channels.some((channel) => channel.platform === platform),
  );
  const results = await Promise.allSettled(
    sources.map(async (platform) => {
      const selected = channels.filter(
        (channel) => channel.platform === platform,
      );
      if (platform === "twitch") {
        if (!process.env.TWITCH_CLIENT_ID || !process.env.TWITCH_CLIENT_SECRET)
          throw new Error("Source not configured");
        return getTwitchFollowedStreams(
          selected.map((channel) => channel.channel),
        );
      }
      if (platform === "kick") {
        if (
          !process.env.KICK_ACCESS_TOKEN &&
          !(process.env.KICK_CLIENT_ID && process.env.KICK_CLIENT_SECRET)
        )
          throw new Error("Source not configured");
        return getKickFollowedStreams(
          selected.map((channel) => channel.channel),
        );
      }
      if (!process.env.YOUTUBE_API_KEY)
        throw new Error("Source not configured");
      return (
        await Promise.all(
          selected.map((channel) => getYoutubeFollowedStreams(channel.channel)),
        )
      ).flat();
    }),
  );
  const streams: Stream[] = results.flatMap((result) =>
    result.status === "fulfilled" ? result.value : [],
  );
  return {
    streams: [
      ...new Map(
        streams.map((stream) => [`${stream.platform}:${stream.id}`, stream]),
      ).values(),
    ],
    sources: sources.map((platform, index) => ({
      platform,
      state: results[index].status === "fulfilled" ? "ok" : "error",
    })),
    updatedAt: new Date().toISOString(),
    limited: false,
  };
}
