"use client";

import { Search, X } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export function SearchBar({ shortcut = false }: { shortcut?: boolean }) {
  const params = useSearchParams();
  const router = useRouter();
  const query = params.get("busca") ?? "";
  const [draft, setDraft] = useState({ query, text: query });
  const value = draft.query === query ? draft.text : query;
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!shortcut) return;
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shortcut]);

  function search(text: string) {
    const next = new URLSearchParams(params);
    if (text.trim()) next.set("busca", text.trim());
    else next.delete("busca");
    next.set("categoria", "todas");
    next.set("idioma", "todos");
    router.push(`/explorar?${next}`);
  }

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        search(value);
      }}
      className="border-control-border bg-control focus-within:border-accent flex min-h-[3.25rem] w-full items-center gap-3 rounded-[0.625rem] border px-4"
    >
      <button
        type="submit"
        aria-label="Buscar lives"
        className="text-muted flex min-h-11 shrink-0 items-center"
      >
        <Search className="size-4" />
      </button>
      <input
        key={query}
        ref={input}
        type="search"
        aria-label="Pesquisar lives"
        placeholder="Jogo, streamer ou transmissão"
        defaultValue={query}
        maxLength={100}
        onChange={(event) => setDraft({ query, text: event.target.value })}
        autoCapitalize="none"
        autoComplete="off"
        enterKeyHint="search"
        className="placeholder:text-muted/70 w-full min-w-0 bg-transparent py-3 text-base outline-none focus-visible:outline-none lg:text-sm"
      />
      {value ? (
        <button
          type="button"
          aria-label="Limpar busca"
          onClick={() => {
            setDraft({ query, text: "" });
            search("");
          }}
          className="text-muted flex min-h-11 items-center"
        >
          <X className="size-4" />
        </button>
      ) : (
        shortcut && (
          <kbd className="text-muted hidden shrink-0 text-[0.6875rem] xl:block">
            Ctrl K
          </kbd>
        )
      )}
    </form>
  );
}
