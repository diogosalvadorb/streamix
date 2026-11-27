import {
  categories,
  getCategory,
  isPlatform,
  type Platform,
  platforms,
  type Stream,
} from "@/lib/streams";

export const sortOptions = [
  { value: "espectadores", label: "Mais espectadores" },
  { value: "menos-espectadores", label: "Menos espectadores" },
  { value: "recentes", label: "Lives mais recentes" },
] as const;

export type SortOrder = (typeof sortOptions)[number]["value"];
export interface Filters {
  category: string;
  language: string;
  platforms: Platform[];
  query: string;
  streamer: string;
  minViewers: string;
  maxViewers: string;
  startedWithin: string;
  sort: SortOrder;
}
export type QueryParams = Record<string, string | string[] | undefined>;
const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

function count(value: string | undefined) {
  if (!value || !/^\d{1,10}$/.test(value)) return "";
  return String(Math.min(1_000_000_000, Number(value)));
}

export function parseFilters(params: QueryParams): Filters {
  const selection = first(params.plataformas);
  const selected =
    selection === undefined
      ? [...platforms]
      : [...new Set(selection.split(",").filter(isPlatform))];
  const sort = first(params.ordem);
  return {
    category:
      first(params.categoria) === "todas"
        ? "todas"
        : getCategory(first(params.categoria)).id,
    language: ["pt", "en", "es", "outros", "todos"].includes(
      first(params.idioma) ?? "",
    )
      ? first(params.idioma)!
      : "pt",
    platforms: selected,
    query: (first(params.busca) ?? "").slice(0, 100),
    streamer: (first(params.streamer) ?? "").slice(0, 100),
    minViewers: count(first(params.min)),
    maxViewers: count(first(params.max)),
    startedWithin: ["30", "60", "180"].includes(first(params.inicio) ?? "")
      ? first(params.inicio)!
      : "",
    sort: sortOptions.some((option) => option.value === sort)
      ? (sort as SortOrder)
      : "espectadores",
  };
}

export function filtersToQuery(filters: Filters) {
  const params = new URLSearchParams();
  params.set("categoria", filters.category);
  params.set("idioma", filters.language);
  if (filters.platforms.length !== platforms.length)
    params.set("plataformas", filters.platforms.join(","));
  if (filters.query) params.set("busca", filters.query);
  if (filters.streamer) params.set("streamer", filters.streamer);
  if (filters.minViewers) params.set("min", filters.minViewers);
  if (filters.maxViewers) params.set("max", filters.maxViewers);
  if (filters.startedWithin) params.set("inicio", filters.startedWithin);
  if (filters.sort !== "espectadores") params.set("ordem", filters.sort);
  return params.toString();
}

export const defaultFilters = () => parseFilters({});
const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

export function filterStreams(
  streams: Stream[],
  filters: Filters,
  now: string,
) {
  return streams
    .filter((stream) => {
      const category = getCategory(stream.category);
      const haystack = normalize(
        `${stream.title} ${stream.channelName} ${stream.categoryLabel ?? category.name} ${stream.category}`,
      );
      const language = stream.language.split("-")[0].toLowerCase();
      return (
        (filters.category === "todas" ||
          stream.category === filters.category) &&
        filters.platforms.includes(stream.platform) &&
        (filters.language === "todos" ||
          (filters.language === "outros"
            ? !["pt", "en", "es"].includes(language)
            : language === filters.language)) &&
        (!filters.query || haystack.includes(normalize(filters.query))) &&
        (!filters.streamer ||
          normalize(stream.channelName).includes(
            normalize(filters.streamer),
          )) &&
        (!filters.minViewers ||
          (stream.viewers !== null &&
            stream.viewers >= Number(filters.minViewers))) &&
        (!filters.maxViewers ||
          (stream.viewers !== null &&
            stream.viewers <= Number(filters.maxViewers))) &&
        (!filters.startedWithin ||
          Date.parse(stream.startedAt) >=
            Date.parse(now) - Number(filters.startedWithin) * 60000)
      );
    })
    .sort((a, b) => {
      if (filters.sort === "recentes")
        return Date.parse(b.startedAt) - Date.parse(a.startedAt);
      if (a.viewers === null) return b.viewers === null ? 0 : 1;
      if (b.viewers === null) return -1;
      return filters.sort === "menos-espectadores"
        ? a.viewers - b.viewers
        : b.viewers - a.viewers;
    });
}

export function activeFilterCount(filters: Filters) {
  return (
    Number(filters.category !== "todas") +
    Number(filters.language !== "todos") +
    Number(filters.platforms.length !== platforms.length) +
    Number(Boolean(filters.streamer)) +
    Number(Boolean(filters.minViewers || filters.maxViewers)) +
    Number(Boolean(filters.startedWithin))
  );
}

export function categoryName(id: string) {
  if (id.startsWith("nome:")) return getCategory(id).name;
  return (
    categories.find((category) => category.id === id)?.name ??
    "Todas as categorias"
  );
}
