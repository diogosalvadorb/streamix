"use client";

import { useLayoutEffect, useRef } from "react";

export function PlaybackFrame({
  src,
  title,
  className,
  onError,
}: {
  src: string;
  title: string;
  className: string;
  onError?: () => void;
}) {
  const iframe = useRef<HTMLIFrameElement>(null);

  useLayoutEffect(() => {
    const frame = iframe.current;
    if (!frame) return;
    frame.src = src;
    // Next.js Activity hides routes without removing their DOM. Destroy the
    // embedded browsing context when hidden, so audio cannot keep playing.
    return () => {
      frame.src = "about:blank";
    };
  }, [src]);

  return (
    <iframe
      ref={iframe}
      title={title}
      allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
      allowFullScreen
      referrerPolicy="strict-origin-when-cross-origin"
      onError={onError}
      className={className}
    />
  );
}
