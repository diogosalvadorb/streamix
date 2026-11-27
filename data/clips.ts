import "server-only";

import { cacheLife } from "next/cache";

import { requestJson } from "@/data/providers/http";
import { getTwitchAppToken } from "@/data/providers/twitch";
import { type ClipSearch, clipSearchUrl, type TwitchClip } from "@/lib/clips";

async function headers() {
  return {
    Authorization: `Bearer ${await getTwitchAppToken()}`,
    "Client-Id": process.env.TWITCH_CLIENT_ID!,
  };
}

export async function getTwitchClips(search: ClipSearch) {
  "use cache";
  cacheLife({ stale: 30, revalidate: 60, expire: 180 });
  const auth = await headers();
  const users = new URL("https://api.twitch.tv/helix/users");
  users.searchParams.set("login", search.channel);
  const user = await requestJson<{
    data: { id: string; display_name: string }[];
  }>(users, { headers: auth });
  if (!user.data.length)
    return { found: false, clips: [] as TwitchClip[], cursor: "" };
  const result = await requestJson<{
    data: TwitchClip[];
    pagination?: { cursor?: string };
  }>(clipSearchUrl(search, user.data[0].id), { headers: auth });
  return {
    found: true,
    clips: result.data.filter(
      (clip) =>
        clip.created_at.slice(0, 10) >= search.start &&
        clip.created_at.slice(0, 10) <= search.end,
    ),
    cursor: result.pagination?.cursor ?? "",
  };
}

export async function getClipDownload(id: string) {
  if (!/^[a-zA-Z0-9_-]{1,150}$/.test(id)) throw new Error("Clipe inválido.");
  const token = process.env.TWITCH_CLIPS_USER_TOKEN;
  if (!token)
    throw new Error(
      "Configure TWITCH_CLIPS_USER_TOKEN com autorização do dono ou editor do canal.",
    );
  const auth = {
    Authorization: `Bearer ${token}`,
    "Client-Id": process.env.TWITCH_CLIENT_ID!,
  };
  const identity = await requestJson<{
    user_id?: string;
    client_id: string;
    scopes: string[];
  }>("https://id.twitch.tv/oauth2/validate", {
    headers: { Authorization: `OAuth ${token}` },
  });
  if (
    !identity.user_id ||
    identity.client_id !== process.env.TWITCH_CLIENT_ID ||
    !identity.scopes.some((scope) =>
      ["editor:manage:clips", "channel:manage:clips"].includes(scope),
    )
  )
    throw new Error(
      "O token precisa pertencer a este aplicativo e incluir editor:manage:clips ou channel:manage:clips.",
    );
  const details = new URL("https://api.twitch.tv/helix/clips");
  details.searchParams.set("id", id);
  const clips = await requestJson<{ data: TwitchClip[] }>(details, {
    headers: await headers(),
  });
  const clip = clips.data[0];
  if (!clip) throw new Error("Clipe não encontrado.");
  const url = new URL("https://api.twitch.tv/helix/clips/downloads");
  url.search = new URLSearchParams({
    editor_id: identity.user_id,
    broadcaster_id: clip.broadcaster_id,
    clip_id: id,
  }).toString();
  const result = await requestJson<{
    data: { clip_id: string; landscape_download_url: string | null }[];
  }>(url, { headers: auth });
  const download = result.data.find(
    (item) => item.clip_id === id,
  )?.landscape_download_url;
  if (!download)
    throw new Error(
      "A Twitch não disponibilizou o download deste clipe para sua conta.",
    );
  const media = new URL(download);
  if (media.protocol !== "https:" || !media.hostname.endsWith(".twitchcdn.net"))
    throw new Error("Endereço de mídia inesperado.");
  return { clip, url: media };
}
