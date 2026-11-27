"use client";

import {
  ArrowDown,
  ChevronDown,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";

import {
  FilterPanel,
  InlineSelect,
} from "@/app/explorar/_components/filter-panel";
import { CatalogStatus } from "@/components/catalog-status";
import { CategoryFavoriteButton } from "@/components/category-favorites";
import { useFollowing } from "@/components/following";
import { PlatformIcon } from "@/components/platform-icon";
import { SearchBar } from "@/components/search-bar";
import { StreamCard } from "@/components/stream-card";
import {
  activeFilterCount,
  categoryName,
  defaultFilters,
  type Filters,
  filtersToQuery,
  filterStreams,
  sortOptions,
} from "@/lib/filters";
import {
  type Catalog,
  categories,
  channelKey,
  formatViewers,
  getCategory,
  platformNames,
  platforms,
} from "@/lib/streams";

export function CatalogBrowser({
  catalog,
  filters,
  followingOnly = false,
  onRefresh,
}: {
  catalog: Catalog;
  filters: Filters;
  followingOnly?: boolean;
  onRefresh?: () => void;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const locationKey = `${pathname}${params.size ? `?${params}` : ""}`;
  useEffect(() => {
    const key = `streamix:scroll:${locationKey}`;
    try {
      const saved = sessionStorage.getItem(key);
      if (saved !== null) {
        sessionStorage.removeItem(key);
        const frame = requestAnimationFrame(() =>
          window.scrollTo({ top: Number(saved) || 0, behavior: "instant" }),
        );
        return () => cancelAnimationFrame(frame);
      }
    } catch {
      /* Let the browser restore scroll when session storage is unavailable. */
    }
  }, [locationKey]);
  const [pending, startTransition] = useTransition();
  const [filterOpen, setFilterOpen] = useState(false);
  const { entries } = useFollowing();
  const categoryOptions = [
    ...new Map(
      [
        ...categories,
        ...(catalog.categories ?? []),
        ...catalog.streams
          .filter((stream) => stream.category !== "outras")
          .map((stream) => getCategory(stream.category)),
        getCategory(filters.category),
      ].map((item) => [item.id, item]),
    ).values(),
  ].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  const sourceStreams = followingOnly
    ? catalog.streams.filter((stream) => entries.includes(channelKey(stream)))
    : catalog.streams;
  const results = filterStreams(sourceStreams, filters, catalog.updatedAt);
  const base = filterStreams(
    sourceStreams,
    { ...filters, platforms: [...platforms] },
    catalog.updatedAt,
  );
  const category = getCategory(filters.category);
  const page = Math.max(
    1,
    Math.min(
      Math.ceil(results.length / 12) || 1,
      Math.floor(Number(params.get("pagina")) || 1),
    ),
  );
  const visible = results.slice(0, page * 12);
  const totalViewers = results.reduce(
    (sum, stream) => sum + (stream.viewers ?? 0),
    0,
  );

  function apply(next: Filters, nextPage = 1) {
    const query = new URLSearchParams(filtersToQuery(next));
    if (nextPage > 1) query.set("pagina", String(nextPage));
    startTransition(() =>
      router.push(`${pathname}?${query}`, { scroll: false }),
    );
  }
  function change<K extends keyof Filters>(key: K, value: Filters[K]) {
    apply({ ...filters, [key]: value });
  }
  function clear() {
    apply({ ...defaultFilters(), category: "todas", language: "todos" });
  }

  return (
    <main className="p-5 lg:p-8" aria-busy={pending}>
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-muted text-[0.6875rem] tracking-[0.09375rem]">
            <span className="lg:hidden">TODO O AO VIVO, JUNTO.</span>
            <span className="hidden lg:inline">
              {followingOnly
                ? "OS CANAIS QUE VOCÊ CURTE"
                : "DESCUBRA SEU PRÓXIMO CANAL"}
            </span>
          </p>
          <h1 className="mt-2 text-[1.625rem] leading-tight font-bold tracking-[-0.0625rem] lg:text-[1.75rem]">
            {followingOnly ? (
              "Seus canais, no mesmo lugar."
            ) : (
              <>
                <span className="lg:hidden">Encontre sua próxima live.</span>
                <span className="hidden lg:inline">O que vamos assistir?</span>
              </>
            )}
          </h1>
        </div>
        <span className="text-muted hidden items-center gap-1.5 text-xs lg:flex">
          <span className="bg-accent size-1.5 rounded-full" />
          Atualizado recentemente
        </span>
      </div>
      <div className="mt-5 lg:hidden">
        <SearchBar />
      </div>
      <section
        aria-label="Categoria selecionada"
        className="border-category-border bg-category relative my-5 overflow-hidden rounded-[0.875rem] border p-5 lg:my-[1.625rem] lg:px-7 lg:py-6"
      >
        <p className="text-accent relative z-10 flex items-center gap-1.5 text-[0.6875rem] tracking-[0.09375rem]">
          <span className="bg-accent size-1.5 rounded-full" />O JOGO ACONTECE
          AQUI
        </p>
        <h2 className="relative z-10 mt-2 text-[2rem] leading-tight font-bold tracking-[-0.1rem] lg:text-[2.375rem]">
          {filters.category === "todas" ? "TODO O AO VIVO" : category.label}
        </h2>
        <p className="text-muted relative z-10 mt-2 text-sm">
          Três plataformas. Todas as perspectivas.
        </p>
        <div className="text-muted relative z-10 mt-4 flex gap-6 text-xs">
          <span>
            <strong className="text-foreground">{results.length}</strong>{" "}
            {results.length === 1 ? "live" : "lives"}
          </span>
          <span>
            <strong className="text-foreground">
              {formatViewers(totalViewers)}
            </strong>{" "}
            assistindo
          </span>
        </div>
        {filters.category !== "todas" && (
          <div className="relative z-10 mt-4">
            <CategoryFavoriteButton id={category.id} />
          </div>
        )}
        <span
          aria-hidden="true"
          className="text-accent/12 pointer-events-none absolute -top-3 right-6 text-[7.1875rem] leading-none font-extrabold tracking-[-1.25rem] italic lg:right-12 lg:text-[8.4375rem]"
        >
          {filters.category === "todas" ? "///" : category.symbol}
        </span>
      </section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Plataforma"
          className="flex max-w-full flex-wrap gap-1.5 lg:gap-2"
        >
          <button
            type="button"
            aria-pressed={filters.platforms.length === 3}
            onClick={() => change("platforms", [...platforms])}
            className={`min-h-11 rounded-lg border px-3 text-sm lg:px-4 ${filters.platforms.length === 3 ? "border-accent bg-accent text-accent-foreground" : "border-control-border bg-control text-foreground"}`}
          >
            Todas <span className="ml-1 hidden lg:inline">{base.length}</span>
          </button>
          {platforms.map((platform) => (
            <button
              type="button"
              key={platform}
              aria-pressed={
                filters.platforms.length === 1 &&
                filters.platforms[0] === platform
              }
              onClick={() => change("platforms", [platform])}
              className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border px-2.5 text-sm lg:px-4 ${filters.platforms.length === 1 && filters.platforms[0] === platform ? "border-accent bg-accent text-accent-foreground" : "border-control-border bg-control hover:border-subtle"}`}
            >
              <PlatformIcon platform={platform} />
              {platformNames[platform]}
              <span
                className={`hidden lg:inline ${filters.platforms.length === 1 && filters.platforms[0] === platform ? "" : "text-muted"}`}
              >
                {base.filter((stream) => stream.platform === platform).length}
              </span>
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setFilterOpen(true)}
          className="border-control-border bg-control hover:border-subtle hidden min-h-11 items-center gap-2 rounded-lg border px-4 text-sm lg:flex"
        >
          <SlidersHorizontal className="size-3.5" />
          Filtros{" "}
          <span className="text-accent">{activeFilterCount(filters)}</span>
        </button>
      </div>
      <div className="mt-[1.125rem] hidden flex-wrap gap-2 lg:flex">
        <InlineSelect
          label="Categoria"
          value={filters.category}
          onChange={(value) => change("category", value)}
          options={[
            { value: "todas", label: "Todas as categorias" },
            ...categoryOptions.map((item) => ({
              value: item.id,
              label: `Categoria: ${item.name}`,
            })),
          ]}
        />
        <InlineSelect
          label="Idioma"
          value={filters.language}
          onChange={(value) => change("language", value)}
          options={[
            { value: "pt", label: "Idioma: Português" },
            { value: "en", label: "Idioma: Inglês" },
            { value: "es", label: "Idioma: Espanhol" },
            { value: "outros", label: "Outros idiomas" },
            { value: "todos", label: "Todos os idiomas" },
          ]}
        />
        <button
          type="button"
          onClick={() => setFilterOpen(true)}
          className="border-control-border bg-control flex min-h-11 items-center gap-3 rounded-lg border px-3 text-sm"
        >
          Espectadores
          <ChevronDown className="size-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setFilterOpen(true)}
          className="border-control-border bg-control flex min-h-11 items-center gap-3 rounded-lg border px-3 text-sm"
        >
          Streamer
          <Search className="size-3.5" />
        </button>
        <InlineSelect
          label="Início da live"
          value={filters.startedWithin}
          onChange={(value) => change("startedWithin", value)}
          options={[
            { value: "", label: "Início da live" },
            { value: "30", label: "Últimos 30 minutos" },
            { value: "60", label: "Última hora" },
            { value: "180", label: "Últimas 3 horas" },
          ]}
        />
      </div>
      <div className="my-[1.125rem] flex items-center justify-between gap-3 lg:mt-6 lg:mb-[1.125rem]">
        <span className="text-muted hidden text-sm lg:block" role="status">
          {results.length}{" "}
          {results.length === 1
            ? "transmissão encontrada"
            : "transmissões encontradas"}
          {filters.query ? ` para “${filters.query}”` : ""}
        </span>
        <button
          type="button"
          onClick={() => setFilterOpen(true)}
          className="border-control-border bg-control flex min-h-11 items-center gap-2 rounded-lg border px-3 text-sm lg:hidden"
        >
          Filtros
          <span className="text-accent">{activeFilterCount(filters)}</span>
        </button>
        <InlineSelect
          label="Ordenar transmissões"
          value={filters.sort}
          onChange={(value) => change("sort", value as Filters["sort"])}
          options={sortOptions}
        />
      </div>
      <div className="text-muted mb-5 flex items-center justify-between text-xs lg:hidden">
        <span role="status">
          {results.length} lives ·{" "}
          {filters.language === "pt"
            ? "Português"
            : filters.language === "en"
              ? "Inglês"
              : filters.language === "todos"
                ? "Todos os idiomas"
                : "Outros idiomas"}
        </span>
        <span className="text-subtle flex items-center gap-1.5">
          <span className="bg-accent size-1.5 rounded-full" />
          Agora
        </span>
      </div>
      {(filters.query ||
        filters.streamer ||
        filters.minViewers ||
        filters.maxViewers) && (
        <div className="text-muted mb-5 flex flex-wrap items-center gap-2 text-xs">
          <span>
            {filters.query && `Busca: ${filters.query} · `}
            {filters.streamer && `Canal: ${filters.streamer} · `}
            {filters.minViewers && `Mínimo: ${filters.minViewers} · `}
            {filters.maxViewers && `Máximo: ${filters.maxViewers}`}
          </span>
          <button
            type="button"
            onClick={clear}
            className="text-accent min-h-11 px-2"
          >
            Limpar filtros
          </button>
        </div>
      )}
      {visible.length ? (
        <div
          className={`grid grid-cols-1 gap-x-[1.125rem] gap-y-7 sm:grid-cols-2 xl:grid-cols-4 ${pending ? "opacity-60" : ""}`}
        >
          {visible.map((stream) => (
            <StreamCard
              key={`${stream.platform}:${stream.id}`}
              stream={stream}
              now={catalog.updatedAt}
            />
          ))}
        </div>
      ) : (
        <section className="border-border bg-surface rounded-xl border px-5 py-16 text-center">
          <Search className="text-accent mx-auto mb-4 size-7" />
          <h2 className="text-xl font-semibold">
            {followingOnly && !entries.length
              ? "Seus favoritos começam aqui"
              : followingOnly && !sourceStreams.length
                ? "Nenhum canal seguido está ao vivo agora"
                : "Nenhuma live com esses filtros"}
          </h2>
          <p className="text-muted mx-auto mt-3 max-w-md text-sm leading-6">
            {followingOnly && !entries.length
              ? "Abra uma transmissão e toque em Seguir canal. Sua seleção fica salva neste navegador."
              : followingOnly && !sourceStreams.length
                ? "Sua lista continua salva. Confira os canais abaixo e atualize para consultar novamente."
                : `Experimente outro canal, idioma ou plataforma em ${categoryName(filters.category)}.`}
          </p>
          <button
            type="button"
            onClick={
              followingOnly && !entries.length
                ? () => router.push("/explorar")
                : clear
            }
            className="bg-accent text-accent-foreground mt-6 min-h-11 rounded-lg px-5 text-sm font-semibold"
          >
            {followingOnly && !entries.length
              ? "Descobrir canais"
              : "Limpar filtros"}
          </button>
        </section>
      )}
      {visible.length < results.length && (
        <div className="mt-7 flex justify-end">
          <button
            type="button"
            disabled={pending}
            onClick={() => apply(filters, page + 1)}
            className="border-control-border bg-control flex min-h-11 items-center gap-2 rounded-lg border px-4 text-sm"
          >
            {pending ? "Carregando…" : "Carregar mais"}
            <ArrowDown className="size-4" />
          </button>
        </div>
      )}
      <CatalogStatus catalog={catalog} onRefresh={onRefresh} />
      {catalog.limited && (
        <p className="text-subtle mt-2 text-xs leading-5">
          Ordenação entre as lives retornadas pelas plataformas. A busca e os
          filtros refinam essa seleção; ela pode não incluir todas as
          transmissões existentes.
        </p>
      )}
      {filterOpen && (
        <FilterPanel
          categoryOptions={categoryOptions}
          open
          filters={filters}
          onClose={() => setFilterOpen(false)}
          onApply={apply}
        />
      )}
    </main>
  );
}
