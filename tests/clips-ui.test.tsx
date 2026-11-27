import assert from "node:assert/strict";
import { test } from "node:test";

import { JSDOM } from "jsdom";
import { act } from "react";

import type { TwitchClip } from "@/lib/clips";

test("clip selection exports metadata to the chosen folder and reports denied media downloads", async (t) => {
  const dom = new JSDOM("<div id='root'></div>", {
    url: "http://localhost:3000",
  });
  const files = new Map<string, Blob | string>();
  const originals = new Map<string, PropertyDescriptor | undefined>();
  for (const [key, value] of Object.entries({
    window: dom.window,
    self: dom.window,
    document: dom.window.document,
    navigator: dom.window.navigator,
    HTMLElement: dom.window.HTMLElement,
    Event: dom.window.Event,
    IS_REACT_ACT_ENVIRONMENT: true,
    fetch: async () =>
      new Response(JSON.stringify({ error: "Sem permissão de editor." }), {
        status: 403,
      }),
  })) {
    originals.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
    Object.defineProperty(globalThis, key, {
      configurable: true,
      writable: true,
      value,
    });
  }
  Object.defineProperty(dom.window, "showDirectoryPicker", {
    value: async () => ({
      name: "Clipes",
      getFileHandle: async (name: string) => ({
        createWritable: async () => ({
          write: async (data: Blob | string) => {
            files.set(name, data);
          },
          close: async () => {},
        }),
      }),
    }),
  });
  const { createRoot } = await import("react-dom/client");
  const { ClipResults } = await import("@/app/clipes/_components/clip-results");
  const root = createRoot(dom.window.document.getElementById("root")!);
  t.after(async () => {
    await act(async () => root.unmount());
    dom.window.close();
    for (const [key, descriptor] of originals) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else Reflect.deleteProperty(globalThis, key);
    }
  });
  const clip: TwitchClip = {
    id: "MyClip",
    broadcaster_id: "123",
    broadcaster_name: "Canal",
    creator_name: "Criador",
    title: "Momento",
    url: "https://clips.twitch.tv/MyClip",
    thumbnail_url: "https://example.com/clip.jpg",
    created_at: "2026-11-27T12:00:00Z",
    duration: 30,
    view_count: 1000,
    video_id: "456",
    vod_offset: 100,
  };
  await act(async () =>
    root.render(
      <ClipResults
        clips={[clip]}
        channel="canal"
        start="2026-11-27"
        end="2026-11-27"
        downloadConfigured
      />,
    ),
  );
  const button = (text: string) =>
    [...dom.window.document.querySelectorAll("button")].find(
      (item) => item.textContent === text,
    )!;
  assert.equal(button("Exportar seleção (.json)").disabled, true);
  await act(async () =>
    (
      dom.window.document.querySelector(
        'input[type="checkbox"]',
      ) as HTMLInputElement
    ).click(),
  );
  await act(async () => button("Escolher pasta").click());
  await act(async () => button("Exportar seleção (.json)").click());
  const content = [...files.values()][0];
  assert.equal(typeof content, "string");
  const manifest = JSON.parse(content as string);
  assert.equal(manifest.clips[0].id, clip.id);
  assert.equal(manifest.authorization.status, "não informada");
  assert.equal(manifest.period.timezone, "UTC");
  assert.match(
    dom.window.document.querySelector('[role="status"]')!.textContent!,
    /vídeos não foram baixados/,
  );
  await act(async () => button("Salvar vídeos na pasta").click());
  assert.match(
    dom.window.document.querySelector('[role="status"]')!.textContent!,
    /0 de 1 vídeos salvos.*Sem permissão de editor/,
  );
  assert.equal(files.size, 1);
  Object.defineProperty(globalThis, "fetch", {
    configurable: true,
    writable: true,
    value: async () =>
      new Response(new Uint8Array([0, 1, 2]), {
        headers: { "Content-Type": "video/mp4" },
      }),
  });
  await act(async () => button("Salvar vídeos na pasta").click());
  assert.equal(files.size, 2);
  assert.ok(files.get("Canal-2026-11-27-MyClip.mp4") instanceof Blob);
  assert.match(
    dom.window.document.querySelector('[role="status"]')!.textContent!,
    /1 vídeos e os metadados salvos/,
  );
});
