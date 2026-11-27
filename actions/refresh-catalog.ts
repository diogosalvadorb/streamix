"use server";

import { updateTag } from "next/cache";

import { getCategory } from "@/lib/streams";

export async function refreshCatalog(category: string) {
  const canonical = category === "todas" ? "todas" : getCategory(category).id;
  updateTag(`catalog:${canonical}`);
}
