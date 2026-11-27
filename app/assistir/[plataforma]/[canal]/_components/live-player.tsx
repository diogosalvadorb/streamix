"use client";

import { ExternalLink, Play, RotateCcw } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";

import { sourceUrl, type Stream } from "@/lib/streams";

export function LivePlayer({ stream }: { stream: Stream }) {
  const [url, setUrl] = useState("");
  const [failed, setFailed] = useState(false);
  const [tooSmall, setTooSmall] = useState(false);
  const player = useRef<HTMLDivElement>(null);

  function start() {
    setFailed(false);
    if (stream.demo) {
      setUrl(
        "https://www.youtube-nocookie.com/embed/V_uHGQUvLPw?autoplay=1&rel=0",
      );
      return;
    }
    if (stream.platform === "twitch") {
      if ((player.current?.clientWidth ?? 0) < 400) {
        setTooSmall(true);
        return;
      }
      setTooSmall(false);
      const query = new URLSearchParams({
        channel: stream.channel,
        parent: window.location.hostname,
        autoplay: "true",
        muted: "false",
      });
      setUrl(`https://player.twitch.tv/?${query}`);
    } else if (stream.platform === "youtube")
      setUrl(
        `https://www.youtube-nocookie.com/embed/${encodeURIComponent(stream.id)}?autoplay=1&rel=0`,
      );
    else
      setUrl(
        `https://player.kick.com/${encodeURIComponent(stream.channel)}?autoplay=true`,
      );
  }

  return (
    <div>
      <div
        ref={player}
        className={`relative aspect-video overflow-hidden rounded-xl bg-black ${stream.platform === "twitch" && !stream.demo ? "min-h-[18.75rem]" : "min-h-[13rem] lg:min-h-[18.75rem]"}`}
      >
        {url && !failed ? (
          <iframe
            key={url}
            src={url}
            title={
              stream.demo
                ? "Trailer oficial de VALORANT — vídeo de demonstração"
                : `Transmissão de ${stream.channelName}`
            }
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            onError={() => setFailed(true)}
            className="absolute inset-0 size-full border-0"
          />
        ) : (
          <>
            <Image
              src={stream.thumbnail}
              alt={`Prévia da transmissão de ${stream.channelName}`}
              fill
              sizes="(max-width: 1023px) 100vw, 75vw"
              className="object-cover"
              unoptimized={!stream.demo}
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/40 p-4 text-center">
              <button
                type="button"
                onClick={start}
                className="border-accent/70 bg-background/80 text-accent ease-press grid size-16 place-items-center rounded-full border transition-transform duration-120 active:scale-[0.97] motion-reduce:transform-none"
                aria-label={
                  stream.demo
                    ? "Reproduzir vídeo de demonstração"
                    : "Reproduzir transmissão"
                }
              >
                <Play className="ml-1 size-7" fill="currentColor" />
              </button>
              <p className="bg-background/85 rounded px-3 py-1.5 text-xs">
                {tooSmall
                  ? "A Twitch exige um player mais largo. Gire a tela ou use Abrir na origem."
                  : failed
                    ? "Não foi possível carregar o player. Tente novamente ou abra na origem."
                    : stream.demo
                      ? "Vídeo de demonstração · trailer de VALORANT"
                      : "Assistir à transmissão"}
              </p>
            </div>
            <span className="bg-live text-accent-foreground absolute top-2.5 left-2.5 rounded px-2 py-1 text-[0.625rem] font-bold">
              {stream.demo ? "PRÉVIA · DEMO" : "● AO VIVO"}
            </span>
          </>
        )}
      </div>
      <div className="text-muted mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
        <p>
          {stream.demo
            ? "Canais ilustrativos. Ao reproduzir, você verá um trailer oficial, não uma live."
            : "Se a live terminou ou o vídeo não carregar, abra na plataforma de origem."}
        </p>
        <div className="flex gap-3">
          {url && (
            <button
              type="button"
              onClick={() => {
                setUrl("");
                setFailed(false);
              }}
              className="text-muted hover:text-accent flex min-h-11 items-center gap-1.5"
            >
              <RotateCcw className="size-3.5" />
              Reiniciar
            </button>
          )}
          <a
            href={sourceUrl(stream)}
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent flex min-h-11 items-center gap-1.5"
          >
            Abrir na origem
            <ExternalLink className="size-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
