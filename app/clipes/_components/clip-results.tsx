"use client";

import { Check, ExternalLink, FolderOpen } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

import { clipFilename, type TwitchClip } from "@/lib/clips";
import { formatViewers } from "@/lib/streams";

// File System Access is available in Chromium browsers; no arbitrary server paths are accepted.
interface ClipDirectory {
  name: string;
  getFileHandle(
    name: string,
    options: { create: boolean },
  ): Promise<{
    createWritable(): Promise<{
      write(data: Blob | string): Promise<void>;
      close(): Promise<void>;
    }>;
  }>;
}
type DirectoryWindow = Window & {
  showDirectoryPicker?: (options: {
    mode: "readwrite";
  }) => Promise<ClipDirectory>;
};

export function ClipResults({
  clips,
  channel,
  start,
  end,
  downloadConfigured,
}: {
  clips: TwitchClip[];
  channel: string;
  start: string;
  end: string;
  downloadConfigured: boolean;
}) {
  const [selected, setSelected] = useState<string[]>([]);
  const [directory, setDirectory] = useState<ClipDirectory | null>(null);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [authorization, setAuthorization] = useState("");
  const [order, setOrder] = useState("views");
  const [visibleCount, setVisibleCount] = useState(24);
  const chosen = clips.filter((clip) => selected.includes(clip.id));
  const sorted = [...clips].sort((a, b) =>
    order === "recent"
      ? Date.parse(b.created_at) - Date.parse(a.created_at)
      : b.view_count - a.view_count,
  );

  async function chooseDirectory() {
    const picker = (window as DirectoryWindow).showDirectoryPicker;
    if (!picker) {
      setMessage(
        "Seu navegador não permite escolher pastas. Use Chrome/Edge ou exporte a seleção pela pasta de downloads.",
      );
      return;
    }
    try {
      setDirectory(await picker.call(window, { mode: "readwrite" }));
      setMessage("");
    } catch (cause) {
      if (!(cause instanceof DOMException && cause.name === "AbortError"))
        setMessage("Não foi possível acessar a pasta. Tente novamente.");
    }
  }
  async function writeFile(name: string, content: Blob | string) {
    if (!directory)
      throw new Error("Escolha uma pasta antes de salvar os vídeos.");
    const handle = await directory.getFileHandle(name, { create: true });
    const file = await handle.createWritable();
    await file.write(content);
    await file.close();
  }
  async function save(videos: boolean) {
    if (!chosen.length) return;
    setSaving(true);
    setMessage("");
    const manifest = JSON.stringify(
      {
        version: 1,
        exportedAt: new Date().toISOString(),
        channel,
        period: { start, end, timezone: "UTC" },
        authorization: {
          status: authorization.trim()
            ? "informada pelo usuário; não verificada"
            : "não informada",
          reference: authorization.trim(),
        },
        clips: chosen,
      },
      null,
      2,
    );
    try {
      const filename = `selecao-${clipFilename(chosen[0])}.json`;
      if (directory) await writeFile(filename, manifest);
      else {
        const url = URL.createObjectURL(
          new Blob([manifest], { type: "application/json" }),
        );
        const link = document.createElement("a");
        link.href = url;
        link.download = filename;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
      if (videos) {
        let count = 0;
        for (const clip of chosen) {
          setMessage(`Salvando vídeo ${count + 1} de ${chosen.length}…`);
          const response = await fetch(
            `/api/clipes/${encodeURIComponent(clip.id)}/download`,
          );
          if (!response.ok) {
            const result: { error?: string } = await response.json();
            throw new Error(
              `${count} de ${chosen.length} vídeos salvos. ${result.error ?? "Não foi possível baixar este clipe."} A seleção foi preservada.`,
            );
          }
          await writeFile(`${clipFilename(clip)}.mp4`, await response.blob());
          count++;
        }
        setMessage(
          `${count} vídeos e os metadados salvos na pasta ${directory?.name}.`,
        );
      } else
        setMessage(
          "Seleção exportada em JSON com links, créditos, datas e referência de autorização. Os vídeos não foram baixados.",
        );
    } catch (cause) {
      setMessage(
        cause instanceof Error
          ? cause.message
          : "Não foi possível salvar. Confira a permissão da pasta.",
      );
    } finally {
      setSaving(false);
    }
  }
  return (
    <section
      className="mt-7"
      aria-label="Resultados de clipes"
      aria-busy={saving}
    >
      <div className="border-category-border bg-category rounded-xl border p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">
            {clips.length} clipes carregados · {selected.length} selecionados
          </h2>
          <label className="text-muted flex items-center gap-2 text-sm">
            Ordenar
            <select
              value={order}
              onChange={(event) => setOrder(event.target.value)}
              className="border-control-border bg-control min-h-11 rounded-lg border px-3"
            >
              <option value="views">Mais vistos</option>
              <option value="recent">Mais recentes</option>
            </select>
          </label>
        </div>
        <p className="text-muted mt-2 text-xs leading-5">
          A Twitch retorna até 100 clipes por canal a cada consulta. A seleção é
          mantida ao carregar mais clipes nesta busca; exporte antes de alterar
          os filtros. O período considera a criação dos clipes.
        </p>
        <label className="mt-4 block max-w-2xl space-y-2 text-sm">
          <span>Referência da autorização para uso no YouTube (opcional)</span>
          <input
            maxLength={2000}
            value={authorization}
            onChange={(event) => setAuthorization(event.target.value)}
            className="border-control-border bg-control min-h-12 w-full rounded-lg border px-3 text-base"
            placeholder="Link das regras ou referência da permissão por escrito"
          />
        </label>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={saving || !clips.length}
            onClick={() =>
              setSelected(
                selected.length === clips.length
                  ? []
                  : clips.map((clip) => clip.id),
              )
            }
            className="border-control-border bg-control min-h-11 rounded-lg border px-3 text-sm disabled:opacity-50"
          >
            {selected.length === clips.length && clips.length
              ? "Desmarcar todos"
              : "Selecionar todos"}
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={chooseDirectory}
            className="border-control-border bg-control inline-flex min-h-11 items-center gap-2 rounded-lg border px-3 text-sm disabled:opacity-50"
          >
            <FolderOpen className="size-4" />
            {directory ? "Alterar pasta" : "Escolher pasta"}
          </button>
          <span className="text-muted text-xs break-all">
            {directory ? `Pasta: ${directory.name}` : "Nenhuma pasta escolhida"}
          </span>
          <button
            type="button"
            disabled={saving || !selected.length}
            onClick={() => save(false)}
            className="border-control-border bg-control min-h-11 rounded-lg border px-3 text-sm disabled:opacity-50"
          >
            Exportar seleção (.json)
          </button>
          <button
            type="button"
            disabled={
              saving || !selected.length || !directory || !downloadConfigured
            }
            onClick={() => save(true)}
            className="bg-accent text-accent-foreground min-h-11 rounded-lg px-4 text-sm font-semibold disabled:opacity-50"
          >
            Salvar vídeos na pasta
          </button>
        </div>
        {!downloadConfigured && (
          <p className="text-muted mt-3 text-xs leading-5">
            Busca e exportação da seleção disponíveis. Para baixar vídeos,
            configure TWITCH_CLIPS_USER_TOKEN no servidor com acesso de
            dono/editor ao canal e escopo editor:manage:clips ou
            channel:manage:clips.
          </p>
        )}
        <p className="text-muted mt-2 text-xs leading-5">
          A pasta pode ser alterada a qualquer momento e precisa ser escolhida
          novamente ao sair da página. Clipes já salvos com o mesmo
          identificador serão substituídos.
        </p>
        {message && (
          <p role="status" className="text-accent mt-4 text-sm leading-6">
            {message}
          </p>
        )}
      </div>
      {!clips.length && (
        <p className="text-muted py-10">
          Nenhum clipe encontrado nesse período. Tente ampliar as datas.
        </p>
      )}
      <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {sorted.slice(0, visibleCount).map((clip) => (
          <article
            key={clip.id}
            className="border-border bg-surface min-w-0 overflow-hidden rounded-xl border"
          >
            <a
              href={clip.url}
              target="_blank"
              rel="noopener noreferrer"
              className="relative block aspect-video"
              aria-label={`Assistir clipe: ${clip.title}`}
            >
              <Image
                src={clip.thumbnail_url || "/images/stream-unavailable.svg"}
                alt={`Prévia de ${clip.broadcaster_name}`}
                fill
                sizes="(max-width:639px) 100vw, (max-width:1279px) 50vw, 33vw"
                className="object-cover"
                unoptimized
              />
              <span className="bg-background/90 absolute right-2 bottom-2 rounded px-2 py-1 text-xs">
                {Math.round(clip.duration)}s
              </span>
            </a>
            <div className="p-4">
              <h3 className="line-clamp-2 text-sm font-semibold">
                {clip.title}
              </h3>
              <p className="text-muted mt-2 text-xs">
                {clip.broadcaster_name} · {formatViewers(clip.view_count)}{" "}
                visualizações
              </p>
              <p className="text-muted mt-2 text-xs">
                {new Date(clip.created_at).toLocaleDateString("pt-BR", {
                  timeZone: "UTC",
                })}{" "}
                · Clipe por {clip.creator_name}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <label className="text-accent inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    disabled={saving}
                    checked={selected.includes(clip.id)}
                    onChange={() =>
                      setSelected((current) =>
                        current.includes(clip.id)
                          ? current.filter((id) => id !== clip.id)
                          : [...current, clip.id],
                      )
                    }
                    className="accent-accent size-5"
                  />
                  <Check className="size-4" />
                  Selecionar
                </label>
                <a
                  href={clip.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted inline-flex min-h-11 items-center gap-2 text-xs"
                >
                  Abrir na Twitch
                  <ExternalLink className="size-3.5" />
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>
      {visibleCount < sorted.length && (
        <button
          type="button"
          onClick={() => setVisibleCount((count) => count + 24)}
          className="border-control-border bg-control mt-5 min-h-11 rounded-lg border px-4 text-sm"
        >
          Mostrar mais clipes carregados (
          {Math.min(visibleCount, sorted.length)} de {sorted.length})
        </button>
      )}
    </section>
  );
}
