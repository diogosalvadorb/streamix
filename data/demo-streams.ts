import "server-only";

import { categories, platforms, type Stream } from "@/lib/streams";

const channels = [
  "taticoz",
  "arena.gg",
  "ninafps",
  "kaizen",
  "luma",
  "pixelplay",
  "sakura",
  "roundfinal",
  "mika",
  "crosshair",
  "jettzinha",
  "orbit",
];
const titles = [
  "Rumo ao Radiante • a última eu juro",
  "AO VIVO: a decisão começa agora",
  "Ranked com o squad, chega junto!",
  "SoloQ até o sol nascer | !sens",
  "Só mais uma ranked · duo imortal",
  "Aprendendo os pixels da nova rotação",
  "Uma partida de cada vez",
  "Treino de mira e conversa boa",
  "Hoje a vitória vem!",
  "Do primeiro round ao último clutch",
  "Juntando o squad para mais uma",
  "Novas estratégias, a mesma resenha",
];
const viewers = [
  24800, 18200, 12600, 8400, 5100, 3200, 1800, 950, 640, 320, 180, 72,
];
const minutes = [134, 92, 48, 185, 26, 12, 70, 46, 34, 20, 8, 4];
const images = [
  "/images/valorant-ascent.jpg",
  "/images/valorant-haven.jpg",
  "/images/valorant-lotus.webp",
];

export function getDemoStreams(now: string): Stream[] {
  return categories.flatMap((category, categoryIndex) => {
    const total = categoryIndex === 0 ? 12 : 4;
    return Array.from({ length: total }, (_, index) => ({
      id: `${category.id}-${index}`,
      platform:
        platforms[
          categoryIndex === 0
            ? [0, 1, 2, 0, 2, 1, 0, 1, 2, 0, 2, 1][index]
            : index % 3
        ],
      channel:
        categoryIndex === 0
          ? channels[index]
          : `${channels[index]}-${category.id}`,
      channelName:
        categoryIndex === 0
          ? channels[index]
          : `${channels[index]}.${category.id}`,
      title:
        categoryIndex === 0
          ? titles[index]
          : [
              `${category.name} com a comunidade`,
              "Mais uma partida, chega junto!",
              "Hoje tem desafio novo",
              "Jogando e trocando uma ideia",
            ][index],
      category: category.id,
      language:
        index === 9 ? "en" : index === 10 ? "es" : index === 11 ? "ja" : "pt",
      viewers:
        categoryIndex === 0
          ? viewers[index]
          : Math.floor(viewers[index] / (categoryIndex + 2)),
      startedAt: new Date(
        Date.parse(now) - minutes[index] * 60000,
      ).toISOString(),
      thumbnail: images[index % 3],
      verified: index < 6,
      demo: true,
    }));
  });
}
