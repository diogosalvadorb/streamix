import { categories, categoryIdForName, getCategory } from "@/lib/streams";

export const initialCategoryFavorites = JSON.stringify(
  categories.map((item) => item.id),
);

export function readFavoriteCategories(raw: string) {
  try {
    const values: unknown = JSON.parse(raw);
    if (!Array.isArray(values))
      return categories.map((item) => getCategory(item.id));
    const result = new Map<string, ReturnType<typeof getCategory>>();
    for (const value of values) {
      if (typeof value !== "string") continue;
      const category = getCategory(value);
      if (category.id !== value) continue;
      const canonical = getCategory(categoryIdForName(category.name));
      result.set(canonical.id, canonical);
    }
    return [...result.values()];
  } catch {
    return categories.map((item) => getCategory(item.id));
  }
}
