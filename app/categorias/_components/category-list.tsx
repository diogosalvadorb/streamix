"use client";

import { Gamepad2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import {
  CategoryFavoriteButton,
  useCategoryFavorites,
} from "@/components/category-favorites";
import { formatViewers, getCategory } from "@/lib/streams";

type CategoryOption = ReturnType<typeof getCategory> & {
  liveCount: number;
  viewers: number;
};

export function CategoryList({
  categories,
  query,
  requestedPage,
  initialOnlyFavorites,
}: {
  categories: CategoryOption[];
  query: string;
  requestedPage: number;
  initialOnlyFavorites: boolean;
}) {
  const { favorites } = useCategoryFavorites();
  const [onlyFavorites, setOnlyFavorites] = useState(initialOnlyFavorites);
  const ids = new Set(favorites.map((item) => item.id));
  const normalize = (value: string) =>
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  const available = new Map(categories.map((item) => [item.id, item]));
  for (const favorite of favorites) {
    if (
      !available.has(favorite.id) &&
      normalize(favorite.name).includes(normalize(query))
    )
      available.set(favorite.id, { ...favorite, liveCount: 0, viewers: 0 });
  }
  const options = [...available.values()].filter(
    (item) => !onlyFavorites || ids.has(item.id),
  );
  const page = Math.min(Math.ceil(options.length / 60) || 1, requestedPage);
  return (
    <>
      <label className="text-foreground mt-5 inline-flex min-h-11 cursor-pointer items-center gap-3 rounded-lg text-sm">
        <input
          type="checkbox"
          name="favoritos"
          value="1"
          form="category-search"
          checked={onlyFavorites}
          onChange={(event) => setOnlyFavorites(event.target.checked)}
          className="accent-accent size-5"
        />
        Apenas favoritos
      </label>
      <p className="text-muted mt-4 text-sm">
        {options.length} categorias disponíveis nesta seleção.
      </p>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {options.slice(0, page * 60).map((category) => {
          const { liveCount, viewers } = category;
          return (
            <article
              key={category.id}
              className="group border-category-border bg-category hover:border-accent relative flex min-h-56 flex-col justify-between overflow-hidden rounded-xl border p-6"
            >
              <Gamepad2 className="text-accent size-6" />
              <div className="relative z-10 mt-8">
                <h2 className="text-2xl font-semibold tracking-tight">
                  <Link
                    href={`/explorar?categoria=${encodeURIComponent(category.id)}&idioma=todos`}
                    className="hover:text-accent rounded-sm"
                  >
                    {category.name}
                  </Link>
                </h2>
                <p className="text-muted mt-2 text-sm">
                  {category.description}
                </p>
                <p className="text-muted mt-4 text-xs">
                  {liveCount ? (
                    <>
                      {liveCount} lives na amostra · {formatViewers(viewers)}{" "}
                      assistindo
                    </>
                  ) : (
                    "Explorar transmissões desta categoria"
                  )}
                </p>
              </div>
              <div className="mt-5">
                <CategoryFavoriteButton id={category.id} />
              </div>
              <span
                aria-hidden="true"
                className="text-accent/10 absolute top-2 right-7 text-8xl font-extrabold italic"
              >
                {category.symbol}
              </span>
            </article>
          );
        })}
      </div>
      {options.length === 0 && (
        <p className="text-muted py-10">
          {onlyFavorites
            ? "Nenhuma categoria favorita encontrada. Favorite categorias ou tente outro nome."
            : "Nenhuma categoria encontrada. Tente outro nome."}
        </p>
      )}
      {page * 60 < options.length && (
        <Link
          className="border-control-border bg-control mt-6 inline-flex min-h-12 items-center rounded-lg border px-5"
          href={`/categorias?${new URLSearchParams({ busca: query, pagina: String(page + 1), ...(onlyFavorites ? { favoritos: "1" } : {}) })}`}
        >
          Mostrar mais categorias
        </Link>
      )}
    </>
  );
}
