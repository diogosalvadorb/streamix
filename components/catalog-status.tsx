"use client";

import { RefreshCw } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";

import { refreshCatalog } from "@/actions/refresh-catalog";
import { type Catalog, platformNames } from "@/lib/streams";

export function CatalogStatus({ catalog }: { catalog: Catalog }) {
  const router = useRouter();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();
  const unavailable = catalog.sources.filter((source) => source.state !== "ok");
  return (
    <div className="text-subtle mt-7 flex flex-wrap items-center justify-between gap-3 text-xs leading-5">
      <p>
        {catalog.demo
          ? "Modo demonstração · canais, números e prévias ilustrativos."
          : unavailable.length
            ? `${unavailable.map((source) => platformNames[source.platform]).join(", ")} indisponível. As demais fontes continuam funcionando.`
            : "Twitch, YouTube e Kick, no mesmo lugar."}
      </p>
      {!catalog.demo && (
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              await refreshCatalog(params.get("categoria") ?? "todas");
              router.refresh();
            })
          }
          className="border-control-border text-muted hover:text-accent flex min-h-11 items-center gap-2 rounded-lg border px-3"
        >
          <RefreshCw className="size-3.5" />
          {pending ? "Atualizando…" : "Tentar novamente"}
        </button>
      )}
    </div>
  );
}
