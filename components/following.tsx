"use client";

import { Heart } from "lucide-react";
import { useCallback, useState, useSyncExternalStore } from "react";

import { channelKey, type Stream } from "@/lib/streams";

const key = "streamix:following:v1";
const changeEvent = "streamix:following-changed";
const empty = "[]";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(changeEvent, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(changeEvent, callback);
  };
}

function read() {
  try {
    return localStorage.getItem(key) ?? empty;
  } catch {
    return empty;
  }
}

export function useFollowing() {
  const raw = useSyncExternalStore(subscribe, read, () => empty);
  let entries: string[] = [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed))
      entries = parsed.filter(
        (item): item is string => typeof item === "string",
      );
  } catch {
    /* Ignore corrupted local preferences. */
  }
  const toggle = useCallback((channel: string) => {
    let current: string[] = [];
    try {
      const value: unknown = JSON.parse(read());
      if (Array.isArray(value))
        current = value.filter(
          (item): item is string => typeof item === "string",
        );
    } catch {
      /* Start with an empty list. */
    }
    const next = current.includes(channel)
      ? current.filter((item) => item !== channel)
      : [...current, channel];
    try {
      localStorage.setItem(key, JSON.stringify(next));
      window.dispatchEvent(new Event(changeEvent));
      return true;
    } catch {
      return false;
    }
  }, []);
  return { entries, toggle };
}

export function FollowButton({ stream }: { stream: Stream }) {
  const { entries, toggle } = useFollowing();
  const [error, setError] = useState(false);
  const selected = entries.includes(channelKey(stream));
  return (
    <span className="flex max-w-52 flex-col items-end gap-2">
      <button
        type="button"
        aria-pressed={selected}
        onClick={() => {
          const saved = toggle(channelKey(stream));
          setError(!saved);
        }}
        className="bg-accent text-accent-foreground ease-press inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold transition-transform duration-120 active:scale-[0.97] motion-reduce:transform-none motion-reduce:transition-none"
      >
        <Heart className="size-4" fill={selected ? "currentColor" : "none"} />
        {selected ? "Seguindo" : "Seguir canal"}
      </button>
      {error && (
        <span role="alert" className="text-xs leading-5 text-red-300">
          Seu navegador não permite salvar favoritos.
        </span>
      )}
    </span>
  );
}
