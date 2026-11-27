import type { Metadata } from "next";
import { Suspense } from "react";

import { CategoryList } from "@/app/categorias/_components/category-list";
import { CatalogSkeleton } from "@/components/catalog-skeleton";
import { CatalogStatus } from "@/components/catalog-status";
import { getCatalog } from "@/data/streams";
import type { QueryParams } from "@/lib/filters";
import { categories } from "@/lib/streams";

export const metadata: Metadata = { title: "Categorias" };

async function CategoriesContent({
  searchParams,
}: {
  searchParams: Promise<QueryParams>;
}) {
  const params = await searchParams;
  const query = (typeof params.busca === "string" ? params.busca : "").slice(
    0,
    100,
  );
  const catalog = await getCatalog("todas");
  const normalize = (value: string) =>
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  const options = (catalog.categories ?? categories).filter((category) =>
    normalize(category.name).includes(normalize(query)),
  );
  const page = Math.min(
    Math.ceil(options.length / 60) || 1,
    Math.max(1, Math.floor(Number(params.pagina)) || 1),
  );
  return (
    <main className="p-5 lg:p-8">
      <p className="text-muted text-[0.6875rem] tracking-widest">
        ESCOLHA SEU PRÓXIMO JOGO
      </p>
      <h1 className="mt-2 text-[1.75rem] font-bold tracking-tight">
        Cada jogo, todas as perspectivas.
      </h1>
      <p className="text-muted mt-3 text-sm">
        Encontre sua comunidade nas três plataformas.
      </p>
      <form
        id="category-search"
        className="mt-6 flex flex-col gap-3 sm:flex-row"
        action="/categorias"
      >
        <input
          aria-label="Buscar categoria"
          name="busca"
          defaultValue={query}
          placeholder="Buscar jogo ou categoria"
          maxLength={100}
          className="border-control-border bg-control min-h-12 w-full rounded-lg border px-4 sm:max-w-md"
        />
        <button className="bg-accent text-background min-h-12 rounded-lg px-5 font-medium">
          Buscar
        </button>
      </form>
      <CategoryList
        categories={options.map((category) => {
          const streams = catalog.streams.filter(
            (stream) => stream.category === category.id,
          );
          return {
            ...category,
            liveCount: streams.length,
            viewers: streams.reduce(
              (sum, stream) => sum + (stream.viewers ?? 0),
              0,
            ),
          };
        })}
        query={query}
        requestedPage={page}
        initialOnlyFavorites={params.favoritos === "1"}
      />
      <CatalogStatus catalog={catalog} />
    </main>
  );
}

export default function CategoriesPage({
  searchParams,
}: PageProps<"/categorias">) {
  return (
    <Suspense fallback={<CatalogSkeleton />}>
      <CategoriesContent searchParams={searchParams} />
    </Suspense>
  );
}
