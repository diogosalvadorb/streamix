"use server";

import { updateTag } from "next/cache";

import { getFollowedCatalog } from "@/data/following";
import { parseFollowedChannel } from "@/lib/followed-channels";

export async function loadFollowing(keys: string[], refresh = false) {
  if (
    !Array.isArray(keys) ||
    keys.length > 50 ||
    keys.some((key) => typeof key !== "string" || !parseFollowedChannel(key))
  )
    throw new Error(
      "Lista de canais inválida; consulte até 50 canais por vez.",
    );
  if (refresh) updateTag("followed-catalog");
  return getFollowedCatalog([...new Set(keys)].sort());
}
