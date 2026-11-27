import assert from "node:assert/strict";
import { test } from "node:test";

import { JSDOM } from "jsdom";
import { act } from "react";

import {
  initialCategoryFavorites,
  readFavoriteCategories,
} from "@/lib/favorite-categories";
import { getCategory } from "@/lib/streams";

test("category favorites default to six games, validate storage and deduplicate GTA aliases", () => {
  const defaults = readFavoriteCategories(initialCategoryFavorites).map(
    (item) => item.id,
  );
  assert.deepEqual(defaults, [
    "valorant",
    "cs2",
    "minecraft",
    "lol",
    "gta5",
    "gta6",
  ]);
  assert.equal(readFavoriteCategories("broken").length, 6);
  assert.deepEqual(readFavoriteCategories("[]"), []);
  assert.deepEqual(
    readFavoriteCategories(
      JSON.stringify([
        null,
        "unknown",
        "gta5",
        "nome:Grand Theft Auto V",
        "nome:Fortnite",
      ]),
    ).map((item) => item.id),
    ["gta5", "nome:Fortnite"],
  );
});

test("favoriting updates the games list immediately and persists additions and removals", async (t) => {
  const dom = new JSDOM("<div id='root'></div>", {
    url: "http://localhost:3000",
  });
  const originals = new Map<string, PropertyDescriptor | undefined>();
  for (const [key, value] of Object.entries({
    window: dom.window,
    self: dom.window,
    document: dom.window.document,
    navigator: dom.window.navigator,
    HTMLElement: dom.window.HTMLElement,
    Event: dom.window.Event,
    localStorage: dom.window.localStorage,
    IS_REACT_ACT_ENVIRONMENT: true,
  })) {
    originals.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
    Object.defineProperty(globalThis, key, {
      configurable: true,
      writable: true,
      value,
    });
  }
  const { createRoot } = await import("react-dom/client");
  const { CategoryFavoriteButton, useCategoryFavorites } =
    await import("@/components/category-favorites");
  const root = createRoot(dom.window.document.getElementById("root")!);
  t.after(async () => {
    await act(async () => root.unmount());
    dom.window.close();
    for (const [key, descriptor] of originals) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else Reflect.deleteProperty(globalThis, key);
    }
  });
  function Games() {
    const { favorites } = useCategoryFavorites();
    return <output>{favorites.map((item) => item.id).join(",")}</output>;
  }
  const render = () => (
    <>
      <Games />
      <CategoryFavoriteButton id="nome:Fortnite" />
    </>
  );
  await act(async () => root.render(render()));
  assert.equal(
    dom.window.document
      .querySelector("output")!
      .textContent!.includes("Fortnite"),
    false,
  );
  await act(async () => dom.window.document.querySelector("button")!.click());
  assert.equal(
    dom.window.document.querySelector("button")!.getAttribute("aria-pressed"),
    "true",
  );
  assert.equal(
    dom.window.document
      .querySelector("output")!
      .textContent!.includes("Fortnite"),
    true,
  );
  await act(async () => root.render(null));
  await act(async () => root.render(render()));
  assert.equal(
    dom.window.document.querySelector("button")!.getAttribute("aria-pressed"),
    "true",
  );
  await act(async () => dom.window.document.querySelector("button")!.click());
  assert.equal(
    dom.window.document
      .querySelector("output")!
      .textContent!.includes("Fortnite"),
    false,
  );
  assert.equal(
    readFavoriteCategories(
      localStorage.getItem("streamix:favorite-categories:v1")!,
    ).length,
    6,
  );
  const { CategoryList } =
    await import("@/app/categorias/_components/category-list");
  await act(async () =>
    root.render(
      <CategoryList
        categories={["valorant", "nome:Fortnite"].map((id) => ({
          ...getCategory(id),
          liveCount: 0,
          viewers: 0,
        }))}
        query=""
        requestedPage={1}
        initialOnlyFavorites={false}
      />,
    ),
  );
  const titles = () =>
    [...dom.window.document.querySelectorAll("h2")].map(
      (element) => element.textContent,
    );
  assert.ok(titles().includes("Fortnite"));
  await act(async () =>
    (
      dom.window.document.querySelector(
        'input[type="checkbox"]',
      ) as HTMLInputElement
    ).click(),
  );
  assert.equal(titles().includes("Fortnite"), false);
  assert.ok(titles().includes("Valorant"));
  await act(async () =>
    (
      dom.window.document.querySelector(
        'button[aria-label="Remover Valorant dos favoritos"]',
      ) as HTMLButtonElement
    ).click(),
  );
  assert.equal(titles().includes("Valorant"), false);
  await act(async () =>
    root.render(
      <CategoryList
        categories={[]}
        query="inexistente"
        requestedPage={1}
        initialOnlyFavorites
      />,
    ),
  );
  assert.match(
    dom.window.document.body.textContent!,
    /Nenhuma categoria favorita encontrada/,
  );
});
