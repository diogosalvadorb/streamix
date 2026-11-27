"use client";

import Image from "next/image";
import { useState } from "react";

export function ChannelAvatar({
  name,
  src,
  size = "small",
}: {
  name: string;
  src: string | null;
  size?: "small" | "large";
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  return (
    <span
      className={`bg-avatar text-accent relative grid shrink-0 place-items-center overflow-hidden rounded-full font-semibold ${size === "large" ? "size-12" : "size-[2.125rem] text-sm"}`}
    >
      {src && src !== failedSrc ? (
        <Image
          src={src}
          alt={`Foto de ${name}`}
          fill
          sizes={size === "large" ? "3rem" : "2.125rem"}
          unoptimized
          className="object-cover"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <span aria-label={`Canal ${name}`}>
          {Array.from(name)[0]?.toUpperCase()}
        </span>
      )}
    </span>
  );
}
