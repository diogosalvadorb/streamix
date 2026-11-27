import { Gamepad2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { CatalogSkeleton } from "@/components/catalog-skeleton";
import { CatalogStatus } from "@/components/catalog-status";
import { getCatalog } from "@/data/streams";
import { categories, formatViewers } from "@/lib/streams";

export const metadata: Metadata = { title: "Categorias" };

async function CategoriesContent() {
  const catalog = await getCatalog("todas");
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
      <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {categories.map((category) => {
          const streams = catalog.streams.filter(
            (stream) => stream.category === category.id,
          );
          return (
            <Link
              key={category.id}
              href={`/explorar?categoria=${category.id}&idioma=todos`}
              className="group border-category-border bg-category hover:border-accent relative flex min-h-56 flex-col justify-between overflow-hidden rounded-xl border p-6"
            >
              <Gamepad2 className="text-accent size-6" />
              <div className="relative z-10 mt-8">
                <h2 className="text-2xl font-semibold tracking-tight">
                  {category.name}
                </h2>
                <p className="text-muted mt-2 text-sm">
                  {category.description}
                </p>
                <p className="text-muted mt-4 text-xs">
                  {streams.length} lives ·{" "}
                  {formatViewers(
                    streams.reduce(
                      (sum, stream) => sum + (stream.viewers ?? 0),
                      0,
                    ),
                  )}{" "}
                  assistindo
                </p>
              </div>
              <span
                aria-hidden="true"
                className="text-accent/10 absolute top-2 right-7 text-8xl font-extrabold italic"
              >
                {category.symbol}
              </span>
            </Link>
          );
        })}
      </div>
      <CatalogStatus catalog={catalog} />
    </main>
  );
}

export default function CategoriesPage() {
  return (
    <Suspense fallback={<CatalogSkeleton />}>
      <CategoriesContent />
    </Suspense>
  );
}
