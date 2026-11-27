import type { Metadata } from "next";
import { Suspense } from "react";

import { CatalogBrowser } from "@/app/explorar/_components/catalog-browser";
import { CatalogSkeleton } from "@/components/catalog-skeleton";
import { getCatalog } from "@/data/streams";
import { parseFilters } from "@/lib/filters";

export const metadata: Metadata = { title: "Seguindo" };

async function FollowingContent({ searchParams }: PageProps<"/seguindo">) {
  const filters = parseFilters({
    categoria: "todas",
    idioma: "todos",
    ...(await searchParams),
  });
  const catalog = await getCatalog(filters.category, filters.language);
  return <CatalogBrowser catalog={catalog} filters={filters} followingOnly />;
}

export default function FollowingPage(props: PageProps<"/seguindo">) {
  return (
    <Suspense fallback={<CatalogSkeleton />}>
      <FollowingContent {...props} />
    </Suspense>
  );
}
