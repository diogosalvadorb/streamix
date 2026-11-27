import Image from "next/image";

import { type Platform, platformNames } from "@/lib/streams";

export function PlatformIcon({ platform }: { platform: Platform }) {
  return (
    <Image
      src={`/platforms/${platform}.ico`}
      alt={platformNames[platform]}
      width={18}
      height={18}
      className="size-[1.0625rem] shrink-0 object-contain"
      unoptimized
    />
  );
}
