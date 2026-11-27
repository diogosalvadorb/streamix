import Link from "next/link";

export function Brand() {
  return (
    <Link
      href="/explorar"
      aria-label="Streamix, início"
      className="flex shrink-0 items-center gap-2.5 rounded-sm text-[1.5rem] font-bold tracking-[-0.075rem] lg:text-[1.625rem]"
    >
      <span aria-hidden="true" className="flex items-center gap-[0.1875rem]">
        <span className="bg-accent h-[1.375rem] w-[0.3125rem] -skew-x-18" />
        <span className="bg-accent h-[1.875rem] w-[0.3125rem] -skew-x-18" />
        <span className="bg-accent h-[1.375rem] w-[0.3125rem] -skew-x-18" />
      </span>
      <span>
        streamix<span className="text-accent">.</span>
      </span>
    </Link>
  );
}
