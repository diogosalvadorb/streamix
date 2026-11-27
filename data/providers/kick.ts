import "server-only";

import { cacheLife } from "next/cache";

import { imageUrl, optionalImageUrl, requestJson } from "@/data/providers/http";
import {
  type KickPage,
  kickStreamsUrl,
  readKickPages,
} from "@/lib/kick-pagination";
import {
  categories,
  type CategoryId,
  categoryIdForName,
  getCategory,
  type Stream,
} from "@/lib/streams";

interface KickStream {
  id: string;
  broadcaster_user: { username: string; profile_picture?: string };
  channel: { slug: string };
  category: { id: number; name: string };
  title: string;
  thumbnail: string;
  viewer_count: number;
  started_at: string;
  language_code: string;
}

async function getToken() {
  "use cache";
  const hasCredentials =
    process.env.KICK_CLIENT_ID && process.env.KICK_CLIENT_SECRET;
  if (!hasCredentials) {
    cacheLife({ stale: 0, revalidate: 1800, expire: 3500 });
    if (!process.env.KICK_ACCESS_TOKEN)
      throw new Error("Kick credentials missing");
    return process.env.KICK_ACCESS_TOKEN;
  }
  const token = await requestJson<{ access_token: string; expires_in: number }>(
    "https://id.kick.com/oauth/token",
    {
      method: "POST",
      body: new URLSearchParams({
        client_id: process.env.KICK_CLIENT_ID!,
        client_secret: process.env.KICK_CLIENT_SECRET!,
        grant_type: "client_credentials",
      }),
    },
  );
  if (
    !token.access_token ||
    !Number.isFinite(token.expires_in) ||
    token.expires_in <= 60
  )
    throw new Error("Invalid Kick token response");
  const lifetime = Math.floor(token.expires_in - 60);
  cacheLife({
    stale: 0,
    revalidate: Math.min(1800, lifetime),
    expire: lifetime,
  });
  return token.access_token;
}

export async function getKickStreams(
  categoryId: CategoryId | "todas",
  language = "todos",
): Promise<Stream[]> {
  const token = await getToken();
  const headers = { Authorization: `Bearer ${token}` };
  if (categoryId === "todas") {
    const streams = await readKickPages(kickStreamsUrl([], language), (url) =>
      requestJson<KickPage<KickStream>>(url, { headers }),
    );
    return normalizeKickStreams(streams);
  }
  const selected = [getCategory(categoryId)];
  const categoryUrl = new URL("https://api.kick.com/public/v2/categories");
  categoryUrl.searchParams.set("limit", "1000");
  categoryUrl.searchParams.set(
    "name",
    selected.map((item) => item.kickName).join(","),
  );
  const matches = await requestJson<{ data: { id: number; name: string }[] }>(
    categoryUrl,
    { headers },
  );
  const ids = matches.data.filter((match) =>
    selected.some(
      (category) =>
        categoryIdForName(category.kickName) === categoryIdForName(match.name),
    ),
  );
  if (!ids.length) return [];
  const streams = await readKickPages(
    kickStreamsUrl(
      ids.map((item) => item.id),
      language,
    ),
    (url) => requestJson<KickPage<KickStream>>(url, { headers }),
  );
  return normalizeKickStreams(streams);
}

export async function getKickCategories(): Promise<string[]> {
  const token = await getToken();
  const result = await requestJson<{ data: { name: string }[] }>(
    "https://api.kick.com/public/v2/categories?limit=1000",
    { headers: { Authorization: `Bearer ${token}` } },
  );
  return result.data.map((category) => category.name);
}

export async function getKickFollowedStreams(
  channels: string[],
): Promise<Stream[]> {
  const token = await getToken();
  const headers = { Authorization: `Bearer ${token}` };
  const url = new URL("https://api.kick.com/public/v1/channels");
  channels.forEach((channel) => url.searchParams.append("slug", channel));
  const matches = await requestJson<{
    data: { broadcaster_user_id: number }[];
  }>(url, { headers });
  if (!matches.data.length) return [];
  const liveUrl = new URL("https://api.kick.com/public/v1/users/livestreams");
  matches.data.forEach((channel) =>
    liveUrl.searchParams.append("user_id", String(channel.broadcaster_user_id)),
  );
  const result = await requestJson<{ data: KickStream[] }>(liveUrl, {
    headers,
  });
  return normalizeKickStreams(result.data);
}

function normalizeKickStreams(streams: KickStream[]): Stream[] {
  return streams.flatMap((item) => {
    const category = categories.find(
      (entry) =>
        entry.kickName.toLowerCase() === item.category.name.toLowerCase(),
    );
    if (!item.channel.slug || !Number.isFinite(Date.parse(item.started_at)))
      return [];
    return [
      {
        id: item.id,
        platform: "kick",
        channel: item.channel.slug,
        channelName: item.broadcaster_user.username,
        channelAvatar: optionalImageUrl(item.broadcaster_user.profile_picture),
        title: item.title,
        category: category?.id ?? categoryIdForName(item.category.name),
        categoryLabel: item.category.name,
        language: item.language_code,
        viewers: item.viewer_count,
        startedAt: item.started_at,
        thumbnail: imageUrl(item.thumbnail),
        verified: false,
      },
    ];
  });
}
