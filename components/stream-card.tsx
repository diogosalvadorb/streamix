"use client";

import { Check, Eye } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

import { ChannelAvatar } from "@/components/channel-avatar";
import { PlatformIcon } from "@/components/platform-icon";
import { formatDuration, formatViewers, type Stream } from "@/lib/streams";

export function StreamCard({ stream, now }: { stream: Stream; now: string }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const channel = stream.platform === "youtube" ? stream.id : stream.channel;
  const returnTo = pathname.startsWith("/assistir")
    ? (params.get("voltar") ?? "/explorar")
    : `${pathname}${params.size ? `?${params}` : ""}`;
  const query = new URLSearchParams({
    categoria: stream.category,
    voltar: returnTo,
  });
  return (
    <article className="group min-w-0">
      <Link
        href={`/assistir/${stream.platform}/${encodeURIComponent(channel)}?${query}`}
        onClick={() => {
          if (!pathname.startsWith("/assistir")) {
            try {
              sessionStorage.setItem(
                `streamix:scroll:${returnTo}`,
                String(window.scrollY),
              );
            } catch {
              /* Navigation still works without storage. */
            }
          }
        }}
        className="block rounded-xl"
        aria-label={`Assistir ${stream.channelName}: ${stream.title}`}
      >
        <div className="bg-surface relative aspect-video overflow-hidden rounded-xl">
          <Image
            src={stream.thumbnail}
            alt={`Prévia de ${stream.channelName}`}
            fill
            sizes="(max-width: 639px) 100vw, (max-width: 1279px) 50vw, 25vw"
            className="object-cover"
            unoptimized
            onError={(event) => {
              event.currentTarget.srcset = "";
              event.currentTarget.src = "/images/stream-unavailable.svg";
            }}
          />
          <span className="bg-live text-accent-foreground absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded px-1.5 py-1 text-[0.625rem] font-bold tracking-wide">
            <span className="bg-accent-foreground size-1 rounded-full" />
            AO VIVO
          </span>
          <span className="bg-background/90 absolute right-2.5 bottom-2.5 inline-flex items-center gap-1.5 rounded px-2 py-1 text-xs tabular-nums">
            <Eye aria-hidden="true" className="size-3.5" />
            {stream.viewers === null
              ? "Público não informado"
              : `${formatViewers(stream.viewers)} espectadores`}
          </span>
        </div>
        <div className="mt-3 flex gap-2.5">
          <ChannelAvatar name={stream.channelName} src={stream.channelAvatar} />
          <div className="min-w-0 flex-1">
            <h3 className="group-hover:text-accent line-clamp-2 text-[0.9375rem] leading-[1.45] font-semibold tracking-[-0.0125rem] lg:text-sm">
              {stream.title}
            </h3>
            <div className="text-muted mt-1 flex items-center justify-between gap-2 text-xs">
              <span className="flex min-w-0 items-center gap-1">
                <span className="truncate">{stream.channelName}</span>
                {stream.verified && (
                  <Check
                    aria-label="Canal verificado"
                    className="text-accent size-3 shrink-0"
                  />
                )}
              </span>
              <PlatformIcon platform={stream.platform} />
            </div>
            <p className="text-subtle mt-1 text-xs">
              {(
                {
                  pt: "Português",
                  en: "Inglês",
                  es: "Espanhol",
                  ja: "Japonês",
                } as Record<string, string>
              )[stream.language.split("-")[0]] ?? "Idioma não informado"}{" "}
              · {formatDuration(stream.startedAt, now)}
            </p>
            <p className="text-muted mt-1.5 flex items-center gap-1.5 text-xs tabular-nums">
              <Eye
                aria-hidden="true"
                className="text-accent size-3.5 shrink-0"
              />
              {stream.viewers === null
                ? "Espectadores não informados"
                : `${stream.viewers.toLocaleString("pt-BR")} ${stream.viewers === 1 ? "pessoa assistindo" : "pessoas assistindo"}`}
            </p>
          </div>
        </div>
      </Link>
    </article>
  );
}
