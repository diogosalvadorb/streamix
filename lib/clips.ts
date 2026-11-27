import type { FollowedChannel } from "@/lib/followed-channels";

export function followedTwitchClipChannels(
  channels: FollowedChannel[],
  selected = "todos",
) {
  return channels.filter(
    (channel) =>
      channel.platform === "twitch" &&
      (selected === "todos" || channel.channel === selected),
  );
}

export interface TwitchClip {
  id: string;
  broadcaster_id: string;
  broadcaster_name: string;
  creator_name: string;
  title: string;
  url: string;
  thumbnail_url: string;
  created_at: string;
  duration: number;
  view_count: number;
  video_id: string;
  vod_offset: number | null;
}

export interface ClipSearch {
  channel: string;
  start: string;
  end: string;
  cursor: string;
}

export interface FollowedClipPage {
  clips: TwitchClip[];
  channels: {
    channel: string;
    state: "ok" | "error" | "not-found";
    cursor: string;
  }[];
}

export function followedClipSearches(
  keys: string[],
  start: string,
  end: string,
  cursors: Record<string, string> = {},
) {
  if (
    !Array.isArray(keys) ||
    keys.length > 10 ||
    keys.some(
      (key) =>
        typeof key !== "string" || !/^twitch:[a-zA-Z0-9_]{1,25}$/.test(key),
    )
  )
    throw new Error("Consulte até 10 canais seguidos da Twitch por lote.");
  if (!cursors || typeof cursors !== "object" || Array.isArray(cursors))
    throw new Error("Paginação inválida.");
  return [...new Set(keys.map((key) => key.slice(7).toLowerCase()))].map(
    (channel) => {
      const cursor = cursors[channel];
      if (cursor !== undefined && typeof cursor !== "string")
        throw new Error("Paginação inválida.");
      return parseClipSearch({ channel, start, end, cursor });
    },
  );
}

export function parseClipSearch(values: {
  channel: string;
  start: string;
  end: string;
  cursor?: string;
}): ClipSearch {
  let channel = values.channel.trim().toLowerCase();
  if (channel.startsWith("https://")) {
    const url = new URL(channel);
    if (!["twitch.tv", "www.twitch.tv"].includes(url.hostname))
      throw new Error("Informe um canal ou link da Twitch.");
    channel = url.pathname.replace(/^\//, "").replace(/\/$/, "");
  }
  if (!/^[a-z0-9_]{1,25}$/.test(channel))
    throw new Error("Informe um nome de canal válido da Twitch.");
  for (const value of [values.start, values.end]) {
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
      !Number.isFinite(Date.parse(`${value}T00:00:00Z`)) ||
      new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) !== value
    )
      throw new Error("Informe datas válidas.");
  }
  if (values.start > values.end)
    throw new Error("A data inicial deve ser anterior ou igual à final.");
  if ((values.cursor?.length ?? 0) > 2048)
    throw new Error("Paginação inválida. Faça uma nova busca.");
  return {
    channel,
    start: values.start,
    end: values.end,
    cursor: values.cursor ?? "",
  };
}

export function clipSearchUrl(search: ClipSearch, broadcasterId: string) {
  const url = new URL("https://api.twitch.tv/helix/clips");
  url.searchParams.set("broadcaster_id", broadcasterId);
  url.searchParams.set("started_at", `${search.start}T00:00:00Z`);
  // Twitch truncates date filters to minutes. Midnight of the next day
  // includes the final minute of the selected end date.
  url.searchParams.set(
    "ended_at",
    new Date(Date.parse(`${search.end}T00:00:00Z`) + 86400000).toISOString(),
  );
  url.searchParams.set("first", "100");
  if (search.cursor) url.searchParams.set("after", search.cursor);
  return url;
}

export function clipFilename(
  clip: Pick<TwitchClip, "id" | "broadcaster_name" | "created_at">,
) {
  const channel =
    clip.broadcaster_name.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 50) ||
    "canal";
  const id = clip.id.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 100);
  return `${channel}-${clip.created_at.slice(0, 10).replace(/[^\d-]/g, "")}-${id}`;
}
