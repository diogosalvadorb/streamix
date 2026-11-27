"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { loadFollowedClips } from "@/actions/load-followed-clips";
import { ClipResults } from "@/app/clipes/_components/clip-results";
import { useFollowing } from "@/components/following";
import { type FollowedClipPage, followedTwitchClipChannels } from "@/lib/clips";

const field =
  "border-control-border bg-control min-h-12 w-full rounded-lg border px-3 text-base";

async function loadBatches(
  keys: string[],
  start: string,
  end: string,
  cursors: Record<string, string> = {},
): Promise<FollowedClipPage> {
  const pages: FollowedClipPage[] = [];
  for (let index = 0; index < keys.length; index += 10)
    pages.push(
      await loadFollowedClips(
        keys.slice(index, index + 10),
        start,
        end,
        cursors,
      ),
    );
  return {
    clips: [
      ...new Map(
        pages.flatMap((page) => page.clips).map((clip) => [clip.id, clip]),
      ).values(),
    ],
    channels: pages.flatMap((page) => page.channels),
  };
}

export function FollowedClips({
  start,
  end,
  requestedChannel,
  downloadConfigured,
}: {
  start: string;
  end: string;
  requestedChannel: string;
  downloadConfigured: boolean;
}) {
  const { channels } = useFollowing();
  const twitchChannels = useMemo(
    () => followedTwitchClipChannels(channels),
    [channels],
  );
  const selected = twitchChannels.some(
    (channel) => channel.channel === requestedChannel.toLowerCase(),
  )
    ? requestedChannel.toLowerCase()
    : "";
  const keys = useMemo(
    () =>
      followedTwitchClipChannels(channels, selected)
        .map((channel) => channel.key)
        .sort(),
    [channels, selected],
  );
  const [attempt, setAttempt] = useState(0);
  const token = JSON.stringify([keys, start, end, attempt]);
  const [result, setResult] = useState<{
    token: string;
    page: FollowedClipPage;
  } | null>(null);
  const [errorToken, setErrorToken] = useState("");
  const [loadingMore, setLoadingMore] = useState(false);
  const [paginationError, setPaginationError] = useState("");
  useEffect(() => {
    if (!keys.length) return;
    let active = true;
    loadBatches(keys, start, end)
      .then((page) => {
        if (active) setResult({ token, page });
      })
      .catch(() => {
        if (active) setErrorToken(token);
      });
    return () => {
      active = false;
    };
  }, [keys, start, end, token]);

  async function loadMore() {
    if (!result || result.token !== token) return;
    setLoadingMore(true);
    setPaginationError("");
    try {
      const cursors = Object.fromEntries(
        result.page.channels
          .filter((channel) => channel.cursor)
          .map((channel) => [channel.channel, channel.cursor]),
      );
      const next = await loadBatches(
        Object.keys(cursors).map((channel) => `twitch:${channel}`),
        start,
        end,
        cursors,
      );
      setResult((current) => {
        if (current?.token !== token) return current;
        const updated = new Map(
          next.channels.map((channel) => [channel.channel, channel]),
        );
        return {
          token,
          page: {
            clips: [
              ...new Map(
                [...current.page.clips, ...next.clips].map((clip) => [
                  clip.id,
                  clip,
                ]),
              ).values(),
            ],
            channels: current.page.channels.map((channel) => {
              const value = updated.get(channel.channel);
              return value?.state === "error"
                ? { ...value, cursor: channel.cursor }
                : (value ?? channel);
            }),
          },
        };
      });
    } catch {
      setPaginationError(
        "Não foi possível carregar mais clipes. Tente novamente.",
      );
    } finally {
      setLoadingMore(false);
    }
  }
  const page = result?.token === token ? result.page : null;
  const unavailable =
    page?.channels.filter((channel) => channel.state !== "ok") ?? [];
  return (
    <>
      <form
        action="/clipes"
        className="mt-7 grid items-end gap-4 sm:grid-cols-2 xl:grid-cols-[minmax(0,2fr)_1fr_1fr_auto]"
      >
        <label className="space-y-2 text-sm">
          <span>Canais seguidos da Twitch</span>
          <select
            key={selected}
            name="canal"
            defaultValue={selected}
            required
            className={field}
          >
            <option value="" disabled>
              Selecione um canal seguido
            </option>
            {twitchChannels.map((channel) => (
              <option key={channel.key} value={channel.channel}>
                {channel.name}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-2 text-sm">
          <span>Data inicial (UTC)</span>
          <input
            type="date"
            name="inicio"
            defaultValue={start}
            required
            className={field}
          />
        </label>
        <label className="space-y-2 text-sm">
          <span>Data final (UTC)</span>
          <input
            type="date"
            name="fim"
            defaultValue={end}
            required
            className={field}
          />
        </label>
        <button
          disabled={!twitchChannels.length}
          className="bg-accent text-accent-foreground min-h-12 rounded-lg px-5 text-sm font-semibold disabled:opacity-50"
        >
          Buscar clipes
        </button>
      </form>
      <p className="text-muted mt-3 text-xs leading-5">
        Usa os canais que você segue no Streamix neste navegador, mesmo que
        estejam fora do ar. Canais da Kick e do YouTube não entram nesta busca.
      </p>
      {!twitchChannels.length ? (
        <div className="border-border bg-surface mt-6 rounded-xl border p-6">
          <h2 className="text-lg font-semibold">
            Siga canais da Twitch para encontrar clipes
          </h2>
          <p className="text-muted mt-3 text-sm">
            Abra uma live e clique em Seguir canal. Os clipes desses canais
            aparecerão aqui.
          </p>
          <Link
            href="/explorar?plataformas=twitch"
            className="text-accent mt-4 inline-flex min-h-11 items-center text-sm"
          >
            Explorar canais da Twitch
          </Link>
        </div>
      ) : !selected ? (
        <p className="text-muted py-10">
          Selecione um canal seguido e clique em Buscar clipes para mostrar os
          resultados.
        </p>
      ) : errorToken === token ? (
        <div role="alert" className="mt-6">
          <p className="text-muted text-sm">
            Não foi possível buscar os clipes. Confira as datas e as credenciais
            da Twitch.
          </p>
          <button
            onClick={() => setAttempt((value) => value + 1)}
            className="bg-accent text-accent-foreground mt-3 min-h-11 rounded-lg px-4 text-sm"
          >
            Tentar novamente
          </button>
        </div>
      ) : !page ? (
        <p role="status" className="text-muted py-10">
          Buscando clipes de {keys.length} canais seguidos…
        </p>
      ) : (
        <>
          {unavailable.length > 0 && (
            <div role="status" className="text-muted mt-5 text-sm leading-6">
              <p>
                Não foi possível consultar:{" "}
                {unavailable
                  .map(
                    (channel) =>
                      `${channel.channel} (${channel.state === "not-found" ? "canal não encontrado" : "falha na consulta"})`,
                  )
                  .join(", ")}
                . Os resultados dos demais canais continuam disponíveis.
              </p>
              <button
                className="text-accent min-h-11"
                onClick={() => setAttempt((value) => value + 1)}
              >
                Tentar novamente
              </button>
            </div>
          )}
          <ClipResults
            key={token}
            clips={page.clips}
            channel={selected}
            start={start}
            end={end}
            downloadConfigured={downloadConfigured}
          />
          {page.channels.some((channel) => channel.cursor) && (
            <button
              disabled={loadingMore}
              onClick={loadMore}
              className="border-control-border bg-control mt-6 min-h-12 rounded-lg border px-5 text-sm disabled:opacity-50"
            >
              {loadingMore
                ? "Carregando…"
                : "Carregar mais clipes dos canais seguidos"}
            </button>
          )}
          {paginationError && (
            <p role="alert" className="text-muted mt-3 text-sm">
              {paginationError}
            </p>
          )}
        </>
      )}
    </>
  );
}
