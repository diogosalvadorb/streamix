import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { WatchView } from "@/app/assistir/[plataforma]/[canal]/_components/watch-view";
import { CatalogSkeleton } from "@/components/catalog-skeleton";
import { getStream } from "@/data/streams";
import { isPlatform } from "@/lib/streams";

export const metadata: Metadata = { title: "Assistir" };

async function WatchContent({
  params,
  searchParams,
}: PageProps<"/assistir/[plataforma]/[canal]">) {
  const [{ plataforma, canal }, query] = await Promise.all([
    params,
    searchParams,
  ]);
  if (!isPlatform(plataforma) || canal.length > 150) notFound();
  const category =
    typeof query.categoria === "string" ? query.categoria : "todas";
  const { stream, catalog } = await getStream(plataforma, canal, category);
  const back =
    typeof query.voltar === "string" &&
    /^\/(explorar|seguindo|categorias)(\?|$)/.test(query.voltar)
      ? query.voltar
      : `/explorar?categoria=${encodeURIComponent(category)}`;
  if (!stream)
    return (
      <main className="mx-auto max-w-xl px-5 py-24 text-center">
        <h1 className="text-2xl font-semibold">
          Esta transmissão não está disponível
        </h1>
        <p className="text-muted mt-4 text-sm leading-6">
          A live pode ter terminado ou a plataforma pode estar indisponível.
          Encontre outra perspectiva do mesmo jogo.
        </p>
        <Link
          href={back}
          className="bg-accent text-accent-foreground mt-6 inline-flex min-h-11 items-center rounded-lg px-5 text-sm font-semibold"
        >
          Encontrar outra live
        </Link>
      </main>
    );
  return <WatchView stream={stream} catalog={catalog} returnTo={back} />;
}

export default function WatchPage(
  props: PageProps<"/assistir/[plataforma]/[canal]">,
) {
  return (
    <Suspense fallback={<CatalogSkeleton />}>
      <WatchContent {...props} />
    </Suspense>
  );
}
