"use client";

import { ArrowLeft, Check, Copy, Maximize2, Minimize2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { ChatPanel } from "@/app/assistir/[plataforma]/[canal]/_components/chat-panel";
import { LivePlayer } from "@/app/assistir/[plataforma]/[canal]/_components/live-player";
import { CatalogStatus } from "@/components/catalog-status";
import { ChannelAvatar } from "@/components/channel-avatar";
import { FollowButton } from "@/components/following";
import { PlatformIcon } from "@/components/platform-icon";
import { StreamCard } from "@/components/stream-card";
import {
  type Catalog,
  formatDuration,
  formatViewers,
  getCategory,
  platformNames,
  type Stream,
} from "@/lib/streams";

export function WatchView({
  stream,
  catalog,
  returnTo,
}: {
  stream: Stream;
  catalog: Catalog;
  returnTo: string;
}) {
  const [cinema, setCinema] = useState(false);
  const [mobileChat, setMobileChat] = useState(false);
  const [copied, setCopied] = useState("");
  const category =
    stream.category === "outras"
      ? { id: "todas", name: stream.categoryLabel ?? "Outras categorias" }
      : getCategory(stream.category);
  const related = catalog.streams
    .filter(
      (item) =>
        item.category === stream.category &&
        !(item.id === stream.id && item.platform === stream.platform),
    )
    .sort((a, b) => (b.viewers ?? 0) - (a.viewers ?? 0))
    .slice(0, 3);

  return (
    <main
      className={`mx-auto w-full p-5 lg:px-8 lg:py-6 ${cinema ? "max-w-none" : "max-w-[84rem]"}`}
    >
      <div className="mb-5 flex items-center justify-between gap-3">
        <Link
          href={returnTo}
          scroll={false}
          className="border-control-border bg-control inline-flex min-h-11 items-center gap-2 rounded-lg border px-3 text-sm"
        >
          <ArrowLeft className="size-3.5" />
          <span className="hidden sm:inline">Voltar para</span>
          {category.name}
        </Link>
        <span className="text-muted hidden text-sm lg:block">
          {category.name} / {stream.channelName}
        </span>
        <button
          type="button"
          aria-pressed={cinema}
          onClick={() => setCinema(!cinema)}
          className="border-control-border bg-control hidden min-h-11 items-center gap-2 rounded-lg border px-4 text-sm lg:flex"
        >
          {cinema ? (
            <Minimize2 className="size-3.5" />
          ) : (
            <Maximize2 className="size-3.5" />
          )}
          {cinema ? "Sair do cinema" : "Modo cinema"}
        </button>
        <button
          type="button"
          aria-label="Copiar link da transmissão"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(window.location.href);
              setCopied("Link copiado");
            } catch {
              setCopied("Copie o endereço na barra do navegador");
            }
          }}
          className="border-control-border bg-control text-muted grid size-11 place-items-center rounded-lg border lg:hidden"
        >
          <Copy className="size-4" />
        </button>
      </div>
      {copied && (
        <p role="status" className="text-accent mb-3 text-xs">
          {copied}
        </p>
      )}
      <div
        className={`grid items-stretch gap-6 ${cinema ? "grid-cols-1" : "lg:grid-cols-[minmax(0,1fr)_18.75rem]"}`}
      >
        <section className="min-w-0">
          <LivePlayer key={`${stream.platform}:${stream.id}`} stream={stream} />
          <div className="mt-5 flex items-start justify-between gap-3">
            <div className="hidden lg:block">
              <ChannelAvatar
                name={stream.channelName}
                src={stream.channelAvatar}
                size="large"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-muted mb-3 flex justify-between gap-3 text-xs lg:hidden">
                <span className="text-accent font-medium">
                  {formatViewers(stream.viewers)} ASSISTINDO
                </span>
                {formatDuration(stream.startedAt, catalog.updatedAt)}
              </p>
              <h1 className="text-[1.4375rem] leading-snug font-semibold tracking-[-0.04375rem] wrap-anywhere">
                {stream.title}
              </h1>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 lg:mt-2">
                <div className="flex items-center gap-2.5">
                  <span className="lg:hidden">
                    <ChannelAvatar
                      name={stream.channelName}
                      src={stream.channelAvatar}
                    />
                  </span>
                  <div className="text-muted flex flex-wrap items-center gap-2 text-xs">
                    <span className="flex items-center gap-1 text-sm lg:text-xs">
                      {stream.channelName}
                      {stream.verified && (
                        <Check className="text-accent size-3" />
                      )}
                    </span>
                    <span className="hidden lg:inline">·</span>
                    <PlatformIcon platform={stream.platform} />
                    {platformNames[stream.platform]}
                  </div>
                </div>
                <div className="lg:hidden">
                  <FollowButton stream={stream} />
                </div>
              </div>
            </div>
            <div className="hidden lg:block">
              <FollowButton stream={stream} />
            </div>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <Link
              href={`/explorar?categoria=${encodeURIComponent(category.id)}`}
              className="border-control-border bg-control rounded-lg border px-3 py-2.5 text-sm"
            >
              {category.name}
            </Link>
            <span className="border-control-border bg-control rounded-lg border px-3 py-2.5 text-sm">
              {stream.language.startsWith("pt")
                ? "Português"
                : stream.language.startsWith("en")
                  ? "Inglês"
                  : "Outro idioma"}
            </span>
            <span className="text-muted ml-auto hidden text-xs xl:inline">
              {formatViewers(stream.viewers)} assistindo ·{" "}
              {formatDuration(stream.startedAt, catalog.updatedAt)}
            </span>
          </div>
          <div className="bg-border my-6 h-px" />
          <div
            role="group"
            aria-label="Conteúdo da transmissão"
            className="mb-6 flex gap-3 lg:hidden"
          >
            <button
              aria-pressed={!mobileChat}
              onClick={() => setMobileChat(false)}
              className={`min-h-11 rounded-lg border px-4 text-sm ${!mobileChat ? "border-accent bg-accent text-accent-foreground" : "border-control-border bg-control"}`}
            >
              Mais lives
            </button>
            <button
              aria-pressed={mobileChat}
              onClick={() => setMobileChat(true)}
              className={`min-h-11 rounded-lg border px-4 text-sm ${mobileChat ? "border-accent bg-accent text-accent-foreground" : "border-control-border bg-control"}`}
            >
              Chat da {platformNames[stream.platform]}
            </button>
          </div>
          {mobileChat && (
            <div className="mb-6 lg:hidden">
              <ChatPanel stream={stream} />
            </div>
          )}
          <section className={mobileChat ? "hidden lg:block" : ""}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-semibold">Continue no jogo</h2>
              <span className="text-muted text-sm">
                Mais lives de {category.name}
              </span>
            </div>
            <div className="grid gap-x-[1.125rem] gap-y-7 sm:grid-cols-2 xl:grid-cols-3">
              {related.map((item) => (
                <StreamCard
                  key={`${item.platform}:${item.id}`}
                  stream={item}
                  now={catalog.updatedAt}
                />
              ))}
            </div>
            {!related.length && (
              <p className="text-muted py-8 text-sm">
                Nenhuma outra live encontrada nesta categoria.
              </p>
            )}
          </section>
          <CatalogStatus catalog={catalog} />
        </section>
        {!cinema && (
          <div className="hidden lg:block">
            <ChatPanel stream={stream} />
          </div>
        )}
      </div>
    </main>
  );
}
