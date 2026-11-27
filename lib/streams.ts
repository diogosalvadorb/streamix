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
  {
    id: "gta5",
    name: "Grand Theft Auto V",
    label: "GTA 5",
    symbol: "V",
    description: "Todas as histórias de Los Santos ao vivo.",
    twitchId: "32982",
    kickName: "Grand Theft Auto V (GTA)",
  },
  {
    id: "gta6",
    name: "Grand Theft Auto VI",
    label: "GTA 6",
    symbol: "VI",
    description: "Encontre a comunidade de GTA 6 ao vivo.",
    twitchId: "1867279146",
    kickName: "Grand Theft Auto VI (GTA)",
  },
] as const;
export type CategoryId = string;

export function categoryIdForName(name: string) {
  return (
    categories.find(
      (item) =>
        item.name.toLowerCase() === name.toLowerCase() ||
        item.kickName.toLowerCase() === name.toLowerCase(),
    )?.id ?? `nome:${name}`
  );
}

export interface Stream {
  id: string;
  platform: Platform;
  channel: string;
  channelName: string;
  channelAvatar: string | null;
  title: string;
  category: CategoryId | "outras";
  categoryLabel?: string;
  language: string;
  viewers: number | null;
  startedAt: string;
  thumbnail: string;
  verified: boolean;
}

export interface SourceStatus {
  platform: Platform;
  state: "ok" | "unconfigured" | "error";
}

export interface Catalog {
  streams: Stream[];
  sources: SourceStatus[];
  updatedAt: string;
  limited: boolean;
  categories?: ReturnType<typeof getCategory>[];
}

export function getCategory(value: string | undefined) {
  if (
    value?.startsWith("nome:") &&
    value.length > 5 &&
    value.length <= 155 &&
    !/[\u0000-\u001f]/.test(value)
  ) {
    const name = value.slice(5);
    return {
      id: value,
      name,
      label: name.toUpperCase(),
      symbol: name.slice(0, 2).toUpperCase(),
      description: "Encontre sua comunidade ao vivo.",
      twitchId: "",
      kickName: name,
    };
  }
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
  if (stream.platform === "youtube")
    return `https://www.youtube.com/watch?v=${encodeURIComponent(stream.id)}`;
  return `https://${stream.platform === "twitch" ? "www.twitch.tv" : "kick.com"}/${encodeURIComponent(stream.channel)}`;
}
