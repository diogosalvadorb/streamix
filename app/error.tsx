"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="mx-auto max-w-xl px-5 py-24 text-center">
      <h1 className="text-2xl font-bold">Não foi possível carregar as lives</h1>
      <p className="text-muted mt-4">Tente novamente em alguns instantes.</p>
      <button
        onClick={reset}
        className="bg-accent text-accent-foreground mt-6 min-h-11 rounded-lg px-5 font-semibold"
      >
        Tentar novamente
      </button>
      <Link href="/explorar" className="text-muted mt-4 block py-3 text-sm">
        Voltar para descobrir
      </Link>
    </main>
  );
}
