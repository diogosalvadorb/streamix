import type { Metadata } from "next";
import { Suspense } from "react";

import { CatalogBrowser } from "@/app/explorar/_components/catalog-browser";
import { CatalogSkeleton } from "@/components/catalog-skeleton";
import { getCatalog } from "@/data/streams";
import { parseFilters, type QueryParams } from "@/lib/filters";

export const metadata: Metadata = { title: "Descobrir" };

async function ExploreResults({
  searchParams,
}: {
  searchParams: Promise<QueryParams>;
}) {
  const filters = parseFilters(await searchParams);
  const catalog = await getCatalog(filters.category, filters.language);
  return <CatalogBrowser catalog={catalog} filters={filters} />;
}

export default function ExplorePage({ searchParams }: PageProps<"/explorar">) {
  return (
    <Suspense fallback={<CatalogSkeleton />}>
      <ExploreResults searchParams={searchParams} />
    </Suspense>
  );
}
