"use client";

import { Check, ChevronDown, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { PlatformIcon } from "@/components/platform-icon";
import { defaultFilters, type Filters, sortOptions } from "@/lib/filters";
import {
  categories,
  getCategory,
  platformNames,
  platforms,
} from "@/lib/streams";

const fieldClass =
  "min-h-12 w-full rounded-lg border border-control-border bg-control px-3 text-base placeholder:text-subtle";

export function FilterPanel({
  categoryOptions = [...categories],
  open,
  filters,
  onClose,
  onApply,
}: {
  categoryOptions?: ReturnType<typeof getCategory>[];
  open: boolean;
  filters: Filters;
  onClose: () => void;
  onApply: (filters: Filters) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState(filters);
  const [error, setError] = useState("");
  useEffect(() => {
    if (open) dialog.current?.showModal();
    else dialog.current?.close();
  }, [open]);
  function update<K extends keyof Filters>(key: K, value: Filters[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
    setError("");
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="filter-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="border-control-border bg-surface text-foreground fixed inset-x-0 top-auto bottom-0 m-0 max-h-[94dvh] w-full max-w-none overflow-y-auto overscroll-contain rounded-t-3xl border p-0 backdrop:bg-black/70 lg:inset-0 lg:m-auto lg:max-w-xl lg:rounded-2xl"
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!draft.platforms.length) {
            setError("Selecione ao menos uma plataforma.");
            return;
          }
          if (
            draft.minViewers &&
            draft.maxViewers &&
            Number(draft.minViewers) > Number(draft.maxViewers)
          ) {
            setError("O máximo deve ser maior ou igual ao mínimo.");
            return;
          }
          onApply(draft);
          onClose();
        }}
        className="p-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] lg:p-7"
      >
        <div
          aria-hidden="true"
          className="bg-subtle/60 mx-auto mb-5 h-1 w-10 rounded-full lg:hidden"
        />
        <div className="flex items-center justify-between gap-3">
          <h2
            id="filter-title"
            className="text-2xl font-semibold tracking-tight"
          >
            Encontre sua live
          </h2>
          <button
            type="button"
            aria-label="Fechar filtros"
            onClick={onClose}
            className="border-control-border bg-control grid size-11 place-items-center rounded-lg border"
          >
            <X className="size-4" />
          </button>
        </div>
        <p className="text-muted mt-2 text-sm">Um bom filtro muda o jogo.</p>
        <fieldset className="mt-5">
          <legend className="text-muted mb-2 text-sm">Plataformas</legend>
          <div className="flex flex-wrap gap-2">
            {platforms.map((platform) => (
              <button
                type="button"
                key={platform}
                aria-pressed={draft.platforms.includes(platform)}
                onClick={() =>
                  update(
                    "platforms",
                    draft.platforms.includes(platform)
                      ? draft.platforms.filter((item) => item !== platform)
                      : [...draft.platforms, platform],
                  )
                }
                className={`inline-flex min-h-11 items-center gap-2 rounded-lg border px-3 text-sm ${draft.platforms.includes(platform) ? "border-accent bg-accent text-accent-foreground" : "border-control-border bg-control text-muted"}`}
              >
                <PlatformIcon platform={platform} />
                {platformNames[platform]}
                {draft.platforms.includes(platform) && (
                  <Check className="size-3" />
                )}
              </button>
            ))}
          </div>
        </fieldset>
        <label className="text-muted mt-5 block text-sm">
          Categoria
          <select
            value={draft.category}
            onChange={(event) => update("category", event.target.value)}
            className={`${fieldClass} mt-2`}
          >
            <option value="todas">Todas as categorias</option>
            {categoryOptions.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-muted mt-5 block text-sm">
          Idioma
          <select
            value={draft.language}
            onChange={(event) => update("language", event.target.value)}
            className={`${fieldClass} mt-2`}
          >
            <option value="pt">Português</option>
            <option value="en">Inglês</option>
            <option value="es">Espanhol</option>
            <option value="outros">Outros idiomas</option>
            <option value="todos">Todos os idiomas</option>
          </select>
        </label>
        <label className="text-muted mt-5 block text-sm">
          Streamer específico
          <input
            value={draft.streamer}
            onChange={(event) => update("streamer", event.target.value)}
            className={`${fieldClass} mt-2`}
            placeholder="Nome do canal"
            maxLength={100}
            autoCapitalize="none"
          />
        </label>
        <fieldset className="mt-5">
          <legend className="text-muted mb-2 text-sm">
            Quantidade de espectadores
          </legend>
          <div className="flex items-center gap-3">
            <input
              aria-label="Mínimo de espectadores"
              type="number"
              inputMode="numeric"
              min={0}
              max={1000000000}
              value={draft.minViewers}
              onChange={(event) => update("minViewers", event.target.value)}
              placeholder="Mínimo"
              className={`${fieldClass} min-w-0`}
            />
            <span className="text-muted">a</span>
            <input
              aria-label="Máximo de espectadores"
              type="number"
              inputMode="numeric"
              min={0}
              max={1000000000}
              value={draft.maxViewers}
              onChange={(event) => update("maxViewers", event.target.value)}
              placeholder="Máximo"
              className={`${fieldClass} min-w-0`}
            />
          </div>
        </fieldset>
        <label className="text-muted mt-5 block text-sm">
          Início da transmissão
          <select
            value={draft.startedWithin}
            onChange={(event) => update("startedWithin", event.target.value)}
            className={`${fieldClass} mt-2`}
          >
            <option value="">Qualquer horário</option>
            <option value="30">Últimos 30 minutos</option>
            <option value="60">Última hora</option>
            <option value="180">Últimas 3 horas</option>
          </select>
        </label>
        <label className="text-muted mt-5 block text-sm">
          Ordenar por
          <select
            value={draft.sort}
            onChange={(event) =>
              update("sort", event.target.value as Filters["sort"])
            }
            className={`${fieldClass} mt-2`}
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        {error && (
          <p role="alert" className="mt-4 text-sm text-red-300">
            {error}
          </p>
        )}
        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={() => {
              setDraft({
                ...defaultFilters(),
                category: "todas",
                language: "todos",
                query: filters.query,
              });
              setError("");
            }}
            className="border-control-border min-h-12 rounded-lg border px-5 text-sm"
          >
            Limpar
          </button>
          <button
            type="submit"
            className="bg-accent text-accent-foreground min-h-12 flex-1 rounded-lg px-5 text-sm font-semibold active:scale-[0.98] motion-reduce:transform-none"
          >
            Mostrar lives
          </button>
        </div>
      </form>
    </dialog>
  );
}

export function InlineSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly { value: string; label: string }[];
}) {
  return (
    <div className="relative">
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="border-control-border bg-control hover:border-subtle min-h-11 w-full max-w-full appearance-none rounded-lg border py-2.5 pr-9 pl-3 text-base lg:text-sm"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="text-muted pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2"
      />
    </div>
  );
}
