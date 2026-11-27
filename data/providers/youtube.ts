import "server-only";

import { cacheLife } from "next/cache";

import { imageUrl, requestJson } from "@/data/providers/http";
import { categories, type CategoryId, type Stream } from "@/lib/streams";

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
  const category = categories.find((item) => item.id === categoryId)!;
  const searchUrl = new URL("https://www.googleapis.com/youtube/v3/search");
  searchUrl.search = new URLSearchParams({
    part: "id",
    type: "video",
    eventType: "live",
    videoEmbeddable: "true",
    maxResults: "50",
    q: category.name,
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
  return result.items.flatMap((item) => {
    const live = item.liveStreamingDetails;
    if (!live?.actualStartTime || live.actualEndTime || !item.status.embeddable)
      return [];
    return [
      {
        id: item.id,
        platform: "youtube",
        channel: item.snippet.channelId,
        channelName: item.snippet.channelTitle,
        title: item.snippet.title,
        category: categoryId,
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
        demo: false,
      },
    ];
  });
}

export async function getYoutubeStreams(category: CategoryId | "todas") {
  const selected = categories.filter(
    (item) => category === "todas" || item.id === category,
  );
  return (
    await Promise.all(selected.map((item) => getCategoryStreams(item.id)))
  ).flat();
}
