import { isPlatform, type Platform, type Stream } from "@/lib/streams";

export interface FollowedChannel {
  key: string;
  platform: Platform;
  channel: string;
  name: string;
  avatar: string | null;
}

export function parseFollowedChannel(value: unknown): FollowedChannel | null {
  const item = typeof value === "string" ? { key: value } : value;
  if (
    !item ||
    typeof item !== "object" ||
    !("key" in item) ||
    typeof item.key !== "string"
  )
    return null;
  const separator = item.key.indexOf(":");
  const platform = item.key.slice(0, separator);
  if (!isPlatform(platform)) return null;
  const channel =
    "channel" in item && typeof item.channel === "string"
      ? item.channel
      : item.key.slice(separator + 1);
  if (!/^[a-zA-Z0-9_-]{1,100}$/.test(channel)) return null;
  return {
    key: `${platform}:${channel.toLowerCase()}`,
    platform,
    channel: platform === "youtube" ? channel : channel.toLowerCase(),
    name:
      "name" in item && typeof item.name === "string"
        ? item.name.slice(0, 100)
        : channel,
    avatar:
      "avatar" in item &&
      typeof item.avatar === "string" &&
      item.avatar.startsWith("https://")
        ? item.avatar
        : null,
  };
}

export function readFollowedChannels(raw: string): FollowedChannel[] {
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return [
      ...new Map(
        value
          .map(parseFollowedChannel)
          .filter((item): item is FollowedChannel => item !== null)
          .map((item) => [item.key, item]),
      ).values(),
    ];
  } catch {
    return [];
  }
}

export function followedChannelFromStream(stream: Stream): FollowedChannel {
  return {
    key: `${stream.platform}:${stream.channel.toLowerCase()}`,
    platform: stream.platform,
    channel: stream.channel,
    name: stream.channelName,
    avatar: stream.channelAvatar,
  };
}

export function followedChannelUrl(channel: FollowedChannel) {
  if (channel.platform === "youtube")
    return `https://www.youtube.com/channel/${encodeURIComponent(channel.channel)}`;
  return `https://${channel.platform === "twitch" ? "www.twitch.tv" : "kick.com"}/${encodeURIComponent(channel.channel)}`;
}
