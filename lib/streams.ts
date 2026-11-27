export const platforms = ["twitch", "youtube", "kick"] as const;
export type Platform = (typeof platforms)[number];
export const platformNames: Record<Platform, string> = {
  twitch: "Twitch",
  youtube: "YouTube",
  kick: "Kick",
};

export const categories = [
  {
    id: "valorant",
    name: "Valorant",
    label: "VALORANT",
    symbol: "V/",
    description: "Cada round, uma nova perspectiva.",
    twitchId: "516575",
    kickName: "VALORANT",
  },
  {
    id: "cs2",
    name: "Counter-Strike 2",
    label: "COUNTER-STRIKE 2",
    symbol: "CS",
    description: "O próximo clutch começa aqui.",
    twitchId: "32399",
    kickName: "Counter-Strike 2",
  },
  {
    id: "minecraft",
    name: "Minecraft",
    label: "MINECRAFT",
    symbol: "M/",
    description: "Um mundo de possibilidades ao vivo.",
    twitchId: "27471",
    kickName: "Minecraft",
  },
  {
    id: "lol",
    name: "League of Legends",
    label: "LEAGUE OF LEGENDS",
    symbol: "L/",
    description: "Todas as rotas levam a uma boa live.",
    twitchId: "21779",
    kickName: "League of Legends",
  },
] as const;
export type CategoryId = (typeof categories)[number]["id"];

export interface Stream {
  id: string;
  platform: Platform;
  channel: string;
  channelName: string;
  title: string;
  category: CategoryId;
  language: string;
  viewers: number | null;
  startedAt: string;
  thumbnail: string;
  verified: boolean;
  demo: boolean;
}

export interface SourceStatus {
  platform: Platform;
  state: "ok" | "unconfigured" | "error";
}

export interface Catalog {
  streams: Stream[];
  sources: SourceStatus[];
  demo: boolean;
  updatedAt: string;
  limited: boolean;
}

export function getCategory(value: string | undefined) {
  return categories.find((category) => category.id === value) ?? categories[0];
}

export function isPlatform(value: string): value is Platform {
  return platforms.some((platform) => platform === value);
}

export function formatViewers(value: number | null) {
  if (value === null) return "Não informado";
  return new Intl.NumberFormat("pt-BR", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

export function formatDuration(startedAt: string, now: string) {
  const minutes = Math.max(
    0,
    Math.floor((Date.parse(now) - Date.parse(startedAt)) / 60000),
  );
  if (!Number.isFinite(minutes)) return "Início não informado";
  if (minutes < 60) return `há ${minutes}min`;
  const rest = minutes % 60;
  return `há ${Math.floor(minutes / 60)}h${rest ? ` ${rest}min` : ""}`;
}

export function channelKey(stream: Pick<Stream, "platform" | "channel">) {
  return `${stream.platform}:${stream.channel.toLowerCase()}`;
}

export function sourceUrl(stream: Stream) {
  if (stream.demo)
    return {
      twitch: "https://www.twitch.tv/directory",
      youtube: "https://www.youtube.com/gaming",
      kick: "https://kick.com/browse",
    }[stream.platform];
  if (stream.platform === "youtube")
    return `https://www.youtube.com/watch?v=${encodeURIComponent(stream.id)}`;
  return `https://${stream.platform === "twitch" ? "www.twitch.tv" : "kick.com"}/${encodeURIComponent(stream.channel)}`;
}
