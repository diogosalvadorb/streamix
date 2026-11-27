import "server-only";

import { cacheLife } from "next/cache";

import { imageUrl, optionalImageUrl, requestJson } from "@/data/providers/http";
import { categories, type CategoryId, type Stream } from "@/lib/streams";

interface TwitchStream {
  id: string;
  user_login: string;
  user_id: string;
  user_name: string;
  game_id: string;
  title: string;
  language: string;
  viewer_count: number;
  started_at: string;
  thumbnail_url: string;
}

async function getToken() {
  "use cache";
  cacheLife({ stale: 0, revalidate: 1800, expire: 3500 });
  const result = await requestJson<{ access_token: string }>(
    "https://id.twitch.tv/oauth2/token",
    {
      method: "POST",
      body: new URLSearchParams({
        client_id: process.env.TWITCH_CLIENT_ID!,
        client_secret: process.env.TWITCH_CLIENT_SECRET!,
        grant_type: "client_credentials",
      }),
    },
  );
  return result.access_token;
}

export async function getTwitchStreams(
  categoryId: CategoryId | "todas",
): Promise<Stream[]> {
  const token = await getToken();
  const url = new URL("https://api.twitch.tv/helix/streams");
  url.searchParams.set("first", "100");
  const selected = categories.filter(
    (category) => categoryId === "todas" || category.id === categoryId,
  );
  selected.forEach((category) =>
    url.searchParams.append("game_id", category.twitchId),
  );
  const result = await requestJson<{ data: TwitchStream[] }>(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      "Client-Id": process.env.TWITCH_CLIENT_ID!,
    },
  });
  const profiles = new Map<string, string | null>();
  const ids = [...new Set(result.data.map((item) => item.user_id))];
  if (ids.length) {
    const usersUrl = new URL("https://api.twitch.tv/helix/users");
    ids.forEach((id) => usersUrl.searchParams.append("id", id));
    try {
      const users = await requestJson<{
        data: { id: string; profile_image_url?: string }[];
      }>(usersUrl, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Client-Id": process.env.TWITCH_CLIENT_ID!,
        },
      });
      users.data.forEach((user) =>
        profiles.set(user.id, optionalImageUrl(user.profile_image_url)),
      );
    } catch {
      /* A missing profile image must not hide a live stream. */
    }
  }
  return result.data.flatMap((item) => {
    const category = categories.find(
      (entry) => entry.twitchId === item.game_id,
    );
    if (
      !category ||
      !item.user_login ||
      !Number.isFinite(Date.parse(item.started_at))
    )
      return [];
    return [
      {
        id: item.id,
        platform: "twitch",
        channel: item.user_login,
        channelName: item.user_name,
        channelAvatar: profiles.get(item.user_id) ?? null,
        title: item.title,
        category: category.id,
        language: item.language,
        viewers: item.viewer_count,
        startedAt: item.started_at,
        thumbnail: imageUrl(
          item.thumbnail_url
            ?.replace("{width}", "640")
            .replace("{height}", "360"),
        ),
        verified: false,
      },
    ];
  });
}
