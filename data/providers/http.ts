import "server-only";

export async function requestJson<T>(
  url: string | URL,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(url, {
    ...init,
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });
  // Never include upstream URLs or response bodies in errors: they may contain API keys.
  if (!response.ok)
    throw new Error(`Platform request failed (${response.status})`);
  return response.json() as Promise<T>;
}

export function imageUrl(value: string | undefined) {
  return optionalImageUrl(value) ?? "/images/stream-unavailable.svg";
}

export function optionalImageUrl(value: string | undefined): string | null {
  try {
    const url = new URL(value ?? "");
    if (url.protocol === "https:") return url.toString();
  } catch {
    /* Missing images use the neutral application fallback. */
  }
  return null;
}
