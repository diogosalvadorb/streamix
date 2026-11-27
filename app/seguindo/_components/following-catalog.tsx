"use client";

import { ExternalLink, Heart } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { loadFollowing } from "@/actions/load-following";
import { CatalogBrowser } from "@/app/explorar/_components/catalog-browser";
import { CatalogSkeleton } from "@/components/catalog-skeleton";
import { ChannelAvatar } from "@/components/channel-avatar";
import { useFollowing } from "@/components/following";
import { PlatformIcon } from "@/components/platform-icon";
import type { Filters } from "@/lib/filters";
import { followedChannelUrl } from "@/lib/followed-channels";
import { type Catalog, channelKey } from "@/lib/streams";

const emptyCatalog: Catalog = {
  streams: [],
  sources: [],
  updatedAt: "1970-01-01T00:00:00Z",
  limited: false,
};

export function FollowingCatalog({ filters }: { filters: Filters }) {
  const { channels, toggle } = useFollowing();
  const requestKeys = useMemo(
    () => channels.map((channel) => `${channel.platform}:${channel.channel}`),
    [channels],
  );
  const [attempt, setAttempt] = useState(0);
  const token = `${JSON.stringify(requestKeys)}:${attempt}`;
  const [result, setResult] = useState<{
    token: string;
    catalog: Catalog;
  } | null>(null);
  const [errorToken, setErrorToken] = useState<string | null>(null);

  useEffect(() => {
    if (!requestKeys.length) return;
    let active = true;
    async function load() {
      const catalogs: Catalog[] = [];
      for (let index = 0; index < requestKeys.length; index += 50) {
        catalogs.push(
          await loadFollowing(
            requestKeys.slice(index, index + 50),
            attempt > 0 && index === 0,
          ),
        );
      }
      const sourceStates = new Map<
        Catalog["sources"][number]["platform"],
        Catalog["sources"][number]
      >();
      catalogs
        .flatMap((catalog) => catalog.sources)
        .forEach((source) => {
          if (sourceStates.get(source.platform)?.state !== "error")
            sourceStates.set(source.platform, source);
        });
      if (active)
        setResult({
          token,
          catalog: {
            streams: catalogs.flatMap((catalog) => catalog.streams),
            sources: [...sourceStates.values()],
            updatedAt: catalogs[0].updatedAt,
            limited: false,
          },
        });
    }
    load().catch(() => {
      if (active) setErrorToken(token);
    });
    return () => {
      active = false;
    };
  }, [requestKeys, token, attempt]);

  const refresh = () => setAttempt((current) => current + 1);
  if (channels.length && errorToken === token)
    return (
      <main className="p-5 lg:p-8">
        <h1 className="text-2xl font-semibold">
          Não foi possível consultar seus canais
        </h1>
        <p className="text-muted mt-3 text-sm">
          Sua lista continua salva neste navegador.
        </p>
        <button
          onClick={refresh}
          className="bg-accent text-accent-foreground mt-5 min-h-11 rounded-lg px-4 text-sm font-semibold"
        >
          Tentar novamente
        </button>
      </main>
    );
  if (channels.length && result?.token !== token) return <CatalogSkeleton />;
  const catalog = channels.length && result ? result.catalog : emptyCatalog;
  const liveChannels = new Set(catalog.streams.map(channelKey));
  const inactive = channels.filter((channel) => !liveChannels.has(channel.key));

  return (
    <>
      <CatalogBrowser
        catalog={catalog}
        filters={filters}
        followingOnly
        onRefresh={refresh}
      />
      {inactive.length > 0 && (
        <section
          className="px-5 pb-8 lg:px-8"
          aria-labelledby="followed-channels-title"
        >
          <h2
            id="followed-channels-title"
            className="mb-4 text-lg font-semibold"
          >
            Seus canais seguidos
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {inactive.map((channel) => {
              const unavailable =
                catalog.sources.find(
                  (source) => source.platform === channel.platform,
                )?.state !== "ok";
              return (
                <article
                  key={channel.key}
                  className="border-border bg-surface flex items-center gap-3 rounded-xl border p-4"
                >
                  <ChannelAvatar name={channel.name} src={channel.avatar} />
                  <div className="min-w-0 flex-1">
                    <a
                      href={followedChannelUrl(channel)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex min-h-11 items-center gap-2 text-sm font-semibold"
                    >
                      <span className="truncate">{channel.name}</span>
                      <ExternalLink className="text-muted size-3 shrink-0" />
                    </a>
                    <p className="text-muted flex items-center gap-2 text-xs">
                      <PlatformIcon platform={channel.platform} />
                      {unavailable ? "Consulta indisponível" : "Fora do ar"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggle(channel.key)}
                    aria-label={`Deixar de seguir ${channel.name}`}
                    className="text-accent hover:bg-selected grid size-11 shrink-0 place-items-center rounded-lg"
                  >
                    <Heart className="size-4" fill="currentColor" />
                  </button>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </>
  );
}
