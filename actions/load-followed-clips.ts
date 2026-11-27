"use server";

import { getTwitchClips } from "@/data/clips";
import {
  type FollowedClipPage,
  followedClipSearches,
  type TwitchClip,
} from "@/lib/clips";

export async function loadFollowedClips(
  keys: string[],
  start: string,
  end: string,
  cursors: Record<string, string> = {},
): Promise<FollowedClipPage> {
  const searches = followedClipSearches(keys, start, end, cursors);
  if (!process.env.TWITCH_CLIENT_ID || !process.env.TWITCH_CLIENT_SECRET)
    throw new Error("Credenciais da Twitch não configuradas.");
  const results = await Promise.allSettled(
    searches.map((search) => getTwitchClips(search)),
  );
  const clips = new Map<string, TwitchClip>();
  const channels = searches.map((search, index) => {
    const result = results[index];
    if (result.status === "rejected")
      return { channel: search.channel, state: "error" as const, cursor: "" };
    result.value.clips.forEach((clip) => clips.set(clip.id, clip));
    return {
      channel: search.channel,
      state: result.value.found ? ("ok" as const) : ("not-found" as const),
      cursor: result.value.cursor,
    };
  });
  return { clips: [...clips.values()], channels };
}
