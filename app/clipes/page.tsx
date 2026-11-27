import type { Metadata } from "next";
import { io } from "next/cache";
import { Suspense } from "react";

import { FollowedClips } from "@/app/clipes/_components/followed-clips";
import type { QueryParams } from "@/lib/filters";

export const metadata: Metadata = { title: "Clipes da Twitch" };

async function ClipsContent({
  searchParams,
}: {
  searchParams: Promise<QueryParams>;
}) {
  const params = await searchParams;
  const first = (key: string) =>
    typeof params[key] === "string" ? params[key] : "";
  await io();
  const now = new Date();
  const end = first("fim") || now.toISOString().slice(0, 10);
  const start =
    first("inicio") ||
    new Date(now.getTime() - 6 * 86400000).toISOString().slice(0, 10);
  const channel = first("canal");
  return (
    <main className="p-5 lg:p-8">
      <p className="text-muted text-xs tracking-widest">
        SUA PRÓXIMA COMPILAÇÃO COMEÇA AQUI
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">
        Clipes da Twitch
      </h1>
      <p className="text-muted mt-3 max-w-3xl text-sm leading-6">
        Encontre clipes dos canais que você segue no Streamix por data de
        criação, selecione os melhores momentos e organize sua seleção. Sem
        análise por IA nesta etapa.
      </p>
      <FollowedClips
        start={start}
        end={end}
        requestedChannel={channel}
        downloadConfigured={Boolean(process.env.TWITCH_CLIPS_USER_TOKEN)}
      />
    </main>
  );
}

export default function ClipsPage({ searchParams }: PageProps<"/clipes">) {
  return (
    <Suspense
      fallback={
        <main className="text-muted p-5 lg:p-8" role="status">
          Carregando clipes…
        </main>
      }
    >
      <ClipsContent searchParams={searchParams} />
    </Suspense>
  );
}
