"use client";

import { ExternalLink, MessageSquare } from "lucide-react";
import { useState } from "react";

import { PlatformIcon } from "@/components/platform-icon";
import { platformNames, sourceUrl, type Stream } from "@/lib/streams";

const messages = [
  { name: "lunar", text: "essa partida tá absurda" },
  { name: "caiog", text: "o clutch vem" },
  { name: "marina", text: "boa noite chat!" },
  { name: "ggmate", text: "mais uma e é radiante" },
  { name: "pixel", text: "que mira foi essa" },
  { name: "ana", text: "boraaaa" },
];

export function ChatPanel({ stream }: { stream: Stream }) {
  const [url, setUrl] = useState("");
  const canEmbed = !stream.demo && stream.platform !== "kick";
  function connect() {
    const parent = window.location.hostname;
    if (stream.platform === "twitch")
      setUrl(
        `https://www.twitch.tv/embed/${encodeURIComponent(stream.channel)}/chat?parent=${encodeURIComponent(parent)}&darkpopout`,
      );
    if (stream.platform === "youtube")
      setUrl(
        `https://www.youtube.com/live_chat?v=${encodeURIComponent(stream.id)}&embed_domain=${encodeURIComponent(parent)}&dark_theme=1`,
      );
  }
  return (
    <aside
      aria-label="Chat da transmissão"
      className="border-border bg-surface flex min-h-[32rem] flex-col rounded-xl border p-5 lg:min-h-[43rem]"
    >
      <div className="border-border flex items-center justify-between gap-2 border-b pb-5">
        <h2 className="text-accent text-sm font-semibold">
          Chat da transmissão
        </h2>
        <MessageSquare className="text-accent size-4" />
      </div>
      <p className="text-subtle mt-5 flex items-center gap-1.5 text-xs">
        <PlatformIcon platform={stream.platform} />
        {stream.demo
          ? "Conversa ilustrativa"
          : `Conversa da ${platformNames[stream.platform]}`}
      </p>
      {url ? (
        <iframe
          src={url}
          title={`Chat de ${stream.channelName}`}
          className="mt-4 min-h-[30rem] w-full flex-1 border-0"
        />
      ) : (
        <>
          {stream.demo && (
            <div className="mt-1 space-y-6 py-5">
              {messages.map((message) => (
                <p key={message.name} className="text-muted text-xs leading-6">
                  <strong className="text-accent mr-2 font-semibold">
                    {message.name}
                  </strong>
                  {message.text}
                </p>
              ))}
            </div>
          )}
          <div className="bg-selected mt-auto rounded-lg p-3.5">
            <p className="text-muted mb-3 text-xs leading-5">
              {stream.demo
                ? "O chat desta prévia é ilustrativo. As conversas reais ficam na plataforma de origem."
                : `Entre na ${platformNames[stream.platform]} para participar do chat.`}
            </p>
            {canEmbed ? (
              <button
                onClick={connect}
                className="border-control-border bg-control flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border px-3 text-sm"
              >
                Abrir chat
              </button>
            ) : (
              <a
                href={sourceUrl(stream)}
                target="_blank"
                rel="noopener noreferrer"
                className="border-control-border bg-control flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border px-3 text-sm"
              >
                Ir para {platformNames[stream.platform]}
                <ExternalLink className="size-3.5" />
              </a>
            )}
          </div>
          <p className="text-muted mt-5 text-xs leading-5">
            Seu lugar na conversa, na plataforma de origem.
          </p>
        </>
      )}
    </aside>
  );
}
