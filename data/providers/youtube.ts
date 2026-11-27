import "server-only";

import { cacheLife } from "next/cache";

import { imageUrl, optionalImageUrl, requestJson } from "@/data/providers/http";
import {
  categories,
  type CategoryId,
  getCategory,
  type Stream,
} from "@/lib/streams";

interface YoutubeVideo {
  id: string;
  snippet: {
    title: string;
    channelId: string;
    channelTitle: string;
    defaultAudioLanguage?: string;
    defaultLanguage?: string;
    thumbnails: { high?: { url: string }; medium?: { url: string } };
  };
  liveStreamingDetails?: {
    actualStartTime?: string;
    actualEndTime?: string;
    concurrentViewers?: string;
  };
  status: { embeddable: boolean };
}

async function getCategoryStreams(categoryId: CategoryId): Promise<Stream[]> {
  "use cache";
  // search.list costs quota; filter/sort interactions reuse this result.
  cacheLife({ stale: 300, revalidate: 300, expire: 900 });
  const category = getCategory(categoryId);
  const searchUrl = new URL("https://www.googleapis.com/youtube/v3/search");
  searchUrl.search = new URLSearchParams({
    part: "id",
    type: "video",
    eventType: "live",
    videoEmbeddable: "true",
    maxResults: "50",
    q: categoryId === "todas" ? "" : category.name,
    key: process.env.YOUTUBE_API_KEY!,
  }).toString();
  const search = await requestJson<{ items: { id: { videoId?: string } }[] }>(
    searchUrl,
  );
  const ids = search.items.flatMap((item) =>
    item.id.videoId ? [item.id.videoId] : [],
  );
  if (!ids.length) return [];
  const videosUrl = new URL("https://www.googleapis.com/youtube/v3/videos");
  videosUrl.search = new URLSearchParams({
    part: "snippet,liveStreamingDetails,status",
    id: ids.join(","),
    key: process.env.YOUTUBE_API_KEY!,
  }).toString();
  const result = await requestJson<{ items: YoutubeVideo[] }>(videosUrl);
  return normalizeVideos(
    result.items,
    categoryId === "todas" ? "outras" : categoryId,
  );
}

export async function getYoutubeStream(
  videoId: string,
  category: string,
): Promise<Stream | undefined> {
  const url = new URL("https://www.googleapis.com/youtube/v3/videos");
  url.search = new URLSearchParams({
    part: "snippet,liveStreamingDetails,status",
    id: videoId,
    key: process.env.YOUTUBE_API_KEY!,
  }).toString();
  const result = await requestJson<{ items: YoutubeVideo[] }>(url);
  const categoryId =
    categories.find((item) => item.id === category)?.id ?? "outras";
  return (await normalizeVideos(result.items, categoryId))[0];
}

export async function getYoutubeFollowedStreams(
  channel: string,
): Promise<Stream[]> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 300, expire: 900 });
  let channelId = channel;
  // The old storage format lowercased YouTube IDs. Recover their original
  // spelling from known results when available; new records preserve it.
  if (channel.startsWith("uc") && channel === channel.toLowerCase()) {
    const match = (await getYoutubeStreams("todas")).find(
      (stream) => stream.channel.toLowerCase() === channel,
    );
    if (!match) throw new Error("Legacy YouTube channel ID cannot be resolved");
    channelId = match.channel;
  }
  const url = new URL("https://www.googleapis.com/youtube/v3/search");
  url.search = new URLSearchParams({
    part: "id",
    channelId,
    type: "video",
    eventType: "live",
    videoEmbeddable: "true",
    maxResults: "10",
    key: process.env.YOUTUBE_API_KEY!,
  }).toString();
  const search = await requestJson<{ items: { id: { videoId?: string } }[] }>(
    url,
  );
  const ids = search.items.flatMap((item) =>
    item.id.videoId ? [item.id.videoId] : [],
  );
  if (!ids.length) return [];
  const videosUrl = new URL("https://www.googleapis.com/youtube/v3/videos");
  videosUrl.search = new URLSearchParams({
    part: "snippet,liveStreamingDetails,status",
    id: ids.join(","),
    key: process.env.YOUTUBE_API_KEY!,
  }).toString();
  const result = await requestJson<{ items: YoutubeVideo[] }>(videosUrl);
  return normalizeVideos(result.items, "outras");
}

async function normalizeVideos(
  items: YoutubeVideo[],
  categoryId: CategoryId | "outras",
): Promise<Stream[]> {
  const avatars = new Map<string, string | null>();
  const channelIds = [...new Set(items.map((item) => item.snippet.channelId))];
  if (channelIds.length) {
    const channelsUrl = new URL(
      "https://www.googleapis.com/youtube/v3/channels",
    );
    channelsUrl.search = new URLSearchParams({
      part: "snippet",
      id: channelIds.join(","),
      key: process.env.YOUTUBE_API_KEY!,
    }).toString();
    try {
      const channels = await requestJson<{
        items: {
          id: string;
          snippet: {
            thumbnails?: {
              default?: { url: string };
              medium?: { url: string };
            };
          };
        }[];
      }>(channelsUrl);
      channels.items.forEach((channel) =>
        avatars.set(
          channel.id,
          optionalImageUrl(
            channel.snippet.thumbnails?.medium?.url ??
              channel.snippet.thumbnails?.default?.url,
          ),
        ),
      );
    } catch {
      /* Keep live results when the channel profile request fails. */
    }
  }
  return items.flatMap((item) => {
    const live = item.liveStreamingDetails;
    if (!live?.actualStartTime || live.actualEndTime || !item.status.embeddable)
      return [];
    return [
      {
        id: item.id,
        platform: "youtube",
        channel: item.snippet.channelId,
        channelName: item.snippet.channelTitle,
        channelAvatar: avatars.get(item.snippet.channelId) ?? null,
        title: item.snippet.title,
        category: categoryId,
        categoryLabel:
          categoryId === "outras"
            ? "YouTube ao vivo"
            : getCategory(categoryId).name,
        language:
          item.snippet.defaultAudioLanguage ??
          item.snippet.defaultLanguage ??
          "und",
        viewers: live.concurrentViewers ? Number(live.concurrentViewers) : null,
        startedAt: live.actualStartTime,
        thumbnail: imageUrl(
          item.snippet.thumbnails.high?.url ??
            item.snippet.thumbnails.medium?.url,
        ),
        verified: false,
      },
    ];
  });
}

export async function getYoutubeStreams(category: CategoryId | "todas") {
  if (category === "todas") return getCategoryStreams("todas");
  const selected = [getCategory(category)];
  return (
    await Promise.all(selected.map((item) => getCategoryStreams(item.id)))
  ).flat();
}
