"use client";

import { Star } from "lucide-react";
import { useCallback, useMemo, useState, useSyncExternalStore } from "react";

import {
  initialCategoryFavorites,
  readFavoriteCategories,
} from "@/lib/favorite-categories";
import { categoryIdForName, getCategory } from "@/lib/streams";

const storageKey = "streamix:favorite-categories:v1";
const changeEvent = "streamix:favorite-categories-changed";

function read() {
  try {
    return localStorage.getItem(storageKey) ?? initialCategoryFavorites;
  } catch {
    return initialCategoryFavorites;
  }
}

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(changeEvent, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(changeEvent, callback);
  };
}

export function useCategoryFavorites() {
  const raw = useSyncExternalStore(
    subscribe,
    read,
    () => initialCategoryFavorites,
  );
  const favorites = useMemo(() => readFavoriteCategories(raw), [raw]);
  const toggle = useCallback((id: string) => {
    const category = getCategory(id);
    if (category.id !== id) return false;
    const canonical = categoryIdForName(category.name);
    const current = readFavoriteCategories(read()).map((item) => item.id);
    const next = current.includes(canonical)
      ? current.filter((item) => item !== canonical)
      : [...current, canonical];
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      window.dispatchEvent(new Event(changeEvent));
      return true;
    } catch {
      return false;
    }
  }, []);
  return { favorites, toggle };
}

export function CategoryFavoriteButton({ id }: { id: string }) {
  const { favorites, toggle } = useCategoryFavorites();
  const [error, setError] = useState(false);
  const category = getCategory(id);
  const selected = favorites.some(
    (item) => item.id === categoryIdForName(category.name),
  );
  return (
    <span className="relative z-10 flex flex-col items-start gap-2">
      <button
        type="button"
        aria-pressed={selected}
        aria-label={`${selected ? "Remover" : "Adicionar"} ${category.name} ${selected ? "dos" : "aos"} favoritos`}
        onClick={() => setError(!toggle(id))}
        className={`border-control-border bg-control hover:bg-selected inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border px-3 text-sm font-medium ${selected ? "text-accent" : "text-muted"}`}
      >
        <Star
          aria-hidden="true"
          className="size-4 shrink-0"
          fill={selected ? "currentColor" : "none"}
        />
        {selected ? "Favoritada" : "Favoritar categoria"}
      </button>
      {error && (
        <span role="alert" className="text-xs text-red-300">
          Seu navegador não permite salvar favoritos.
        </span>
      )}
    </span>
  );
}
