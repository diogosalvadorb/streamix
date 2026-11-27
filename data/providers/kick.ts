import "server-only";

import { imageUrl, requestJson } from "@/data/providers/http";
import { categories, type CategoryId, type Stream } from "@/lib/streams";

interface KickStream {
  id: string;
  broadcaster_user: { username: string };
  channel: { slug: string };
  category: { id: number; name: string };
  title: string;
  thumbnail: string;
  viewer_count: number;
  started_at: string;
  language_code: string;
}

export async function getKickStreams(
  categoryId: CategoryId | "todas",
): Promise<Stream[]> {
  const headers = { Authorization: `Bearer ${process.env.KICK_ACCESS_TOKEN}` };
  const selected = categories.filter(
    (category) => categoryId === "todas" || category.id === categoryId,
  );
  const categoryUrl = new URL("https://api.kick.com/public/v2/categories");
  categoryUrl.searchParams.set(
    "name",
    selected.map((item) => item.kickName).join(","),
  );
  const matches = await requestJson<{ data: { id: number; name: string }[] }>(
    categoryUrl,
    { headers },
  );
  const ids = matches.data.filter((match) =>
    selected.some(
      (category) =>
        category.kickName.toLowerCase() === match.name.toLowerCase(),
    ),
  );
  if (!ids.length) return [];
  const url = new URL("https://api.kick.com/public/v2/livestreams");
  url.searchParams.set("limit", "1000");
  ids.forEach((item) =>
    url.searchParams.append("category_id", String(item.id)),
  );
  const response = await requestJson<{ data: KickStream[] }>(url, { headers });
  return response.data.flatMap((item) => {
    const category = categories.find(
      (entry) =>
        entry.kickName.toLowerCase() === item.category.name.toLowerCase(),
    );
    if (
      !category ||
      !item.channel.slug ||
      !Number.isFinite(Date.parse(item.started_at))
    )
      return [];
    return [
      {
        id: item.id,
        platform: "kick",
        channel: item.channel.slug,
        channelName: item.broadcaster_user.username,
        title: item.title,
        category: category.id,
        language: item.language_code,
        viewers: item.viewer_count,
        startedAt: item.started_at,
        thumbnail: imageUrl(item.thumbnail),
        verified: false,
        demo: false,
      },
    ];
  });
}
