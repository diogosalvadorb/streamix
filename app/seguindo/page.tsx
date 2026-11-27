import type { Metadata } from "next";
import { Suspense } from "react";

import { FollowingCatalog } from "@/app/seguindo/_components/following-catalog";
import { CatalogSkeleton } from "@/components/catalog-skeleton";
import { parseFilters } from "@/lib/filters";

export const metadata: Metadata = { title: "Seguindo" };

async function FollowingContent({ searchParams }: PageProps<"/seguindo">) {
  const filters = parseFilters({
    categoria: "todas",
    idioma: "todos",
    ...(await searchParams),
  });
  return <FollowingCatalog filters={filters} />;
}

export default function FollowingPage(props: PageProps<"/seguindo">) {
  return (
    <Suspense fallback={<CatalogSkeleton />}>
      <FollowingContent {...props} />
    </Suspense>
  );
}
