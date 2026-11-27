import "server-only";

import { cacheLife } from "next/cache";

import { imageUrl, optionalImageUrl, requestJson } from "@/data/providers/http";
import {
  categories,
  type CategoryId,
  categoryIdForName,
  getCategory,
  type Stream,
} from "@/lib/streams";
import {
  readTwitchPages,
  type TwitchPage,
  twitchStreamsUrl,
} from "@/lib/twitch-pagination";

interface TwitchStream {
  id: string;
  user_login: string;
  user_id: string;
  user_name: string;
  game_id: string;
  game_name?: string;
  title: string;
  language: string;
  viewer_count: number;
  started_at: string;
  thumbnail_url: string;
}

export async function getTwitchAppToken() {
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

export async function getTwitchCategories(): Promise<string[]> {
  const token = await getTwitchAppToken();
  const games = await readTwitchPages<{ id: string; name: string }>(
    new URL("https://api.twitch.tv/helix/games/top?first=100"),
    (url) =>
      requestJson(url, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Client-Id": process.env.TWITCH_CLIENT_ID!,
        },
      }),
    3,
  );
  return games.map((game) => game.name);
}

export async function getTwitchStreams(
  categoryId: CategoryId | "todas",
  language = "todos",
): Promise<Stream[]> {
  const token = await getTwitchAppToken();
  const initialUrl = twitchStreamsUrl(categoryId, language);
  if (categoryId.startsWith("nome:")) {
    const games = new URL("https://api.twitch.tv/helix/games");
    games.searchParams.set("name", getCategory(categoryId).name);
    const match = await requestJson<{ data: { id: string }[] }>(games, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Client-Id": process.env.TWITCH_CLIENT_ID!,
      },
    });
    if (!match.data.length) return [];
    initialUrl.searchParams.set("game_id", match.data[0].id);
  }
  const streams = await readTwitchPages(initialUrl, (url) =>
    requestJson<TwitchPage<TwitchStream>>(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Client-Id": process.env.TWITCH_CLIENT_ID!,
      },
    }),
  );
  return normalizeStreams(streams, token);
}

export async function getTwitchStream(
  channel: string,
): Promise<Stream | undefined> {
  const token = await getTwitchAppToken();
  const url = new URL("https://api.twitch.tv/helix/streams");
  url.searchParams.set("user_login", channel);
  const result = await requestJson<TwitchPage<TwitchStream>>(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      "Client-Id": process.env.TWITCH_CLIENT_ID!,
    },
  });
  return (await normalizeStreams(result.data, token))[0];
}

export async function getTwitchFollowedStreams(
  channels: string[],
): Promise<Stream[]> {
  const token = await getTwitchAppToken();
  const url = new URL("https://api.twitch.tv/helix/streams");
  channels.forEach((channel) => url.searchParams.append("user_login", channel));
  const result = await requestJson<TwitchPage<TwitchStream>>(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      "Client-Id": process.env.TWITCH_CLIENT_ID!,
    },
  });
  return normalizeStreams(result.data, token);
}

async function normalizeStreams(
  streams: TwitchStream[],
  token: string,
): Promise<Stream[]> {
  const profiles = new Map<string, string | null>();
  const ids = [...new Set(streams.map((item) => item.user_id))];
  const batches: string[][] = [];
  for (let index = 0; index < ids.length; index += 100)
    batches.push(ids.slice(index, index + 100));
  await Promise.all(
    batches.map(async (batch) => {
      const usersUrl = new URL("https://api.twitch.tv/helix/users");
      batch.forEach((id) => usersUrl.searchParams.append("id", id));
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
    }),
  );
  return streams.flatMap((item) => {
    const category = categories.find(
      (entry) => entry.twitchId === item.game_id,
    );
    if (!item.user_login || !Number.isFinite(Date.parse(item.started_at)))
      return [];
    return [
      {
        id: item.id,
        platform: "twitch",
        channel: item.user_login,
        channelName: item.user_name,
        channelAvatar: profiles.get(item.user_id) ?? null,
        title: item.title,
        category:
          category?.id ??
          (item.game_name ? categoryIdForName(item.game_name) : "outras"),
        categoryLabel: item.game_name ?? category?.name ?? "Outra categoria",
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
