"use client";

import { CircleUserRound, Compass, Grid2X2, Heart } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import type { ReactNode } from "react";

import { Brand } from "@/components/brand";
import { useFollowing } from "@/components/following";
import { SearchBar } from "@/components/search-bar";
import { categories, getCategory } from "@/lib/streams";

const navigation = [
  {
    href: "/explorar",
    label: "Descobrir",
    sideLabel: "Explorar lives",
    icon: Compass,
  },
  {
    href: "/seguindo",
    label: "Seguindo",
    sideLabel: "Canais seguindo",
    icon: Heart,
  },
  {
    href: "/categorias",
    label: "Categorias",
    sideLabel: "Categorias",
    icon: Grid2X2,
  },
  {
    href: "/perfil",
    label: "Perfil",
    sideLabel: "Perfil",
    icon: CircleUserRound,
  },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const category = getCategory(params.get("categoria") ?? undefined);
  const watching = pathname.startsWith("/assistir/");
  const { entries } = useFollowing();

  return (
    <>
      <a
        href="#conteudo"
        className="bg-accent text-accent-foreground fixed top-3 left-3 z-50 -translate-y-24 rounded-lg px-4 py-3 focus:translate-y-0"
      >
        Pular para o conteúdo
      </a>
      <header className="border-border flex min-h-[4.25rem] items-center gap-8 border-b px-5 pt-[env(safe-area-inset-top)] lg:min-h-[5.25rem] lg:gap-10 lg:px-9">
        <Brand />
        <nav
          aria-label="Navegação principal"
          className="hidden items-center gap-8 text-sm lg:flex"
        >
          {navigation.slice(0, 3).map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={pathname === item.href ? "page" : undefined}
              className={`rounded-sm py-3 ${pathname === item.href ? "text-accent font-semibold" : "text-muted hover:text-foreground"}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto hidden w-full max-w-[23.75rem] lg:block">
          <SearchBar shortcut />
        </div>
        <Link
          href="/perfil"
          aria-label="Preferências do perfil local"
          className="text-accent ml-auto grid size-11 shrink-0 place-items-center rounded-full lg:ml-0"
        >
          <span className="bg-avatar grid size-[2.125rem] place-items-center rounded-full text-sm font-semibold">
            <CircleUserRound aria-hidden="true" className="size-4" />
          </span>
        </Link>
      </header>
      <div
        className={
          watching
            ? ""
            : "lg:grid lg:min-h-[calc(100dvh-5.25rem)] lg:grid-cols-[14rem_minmax(0,1fr)]"
        }
      >
        {!watching && (
          <aside className="border-border hidden flex-col border-r px-6 py-[1.875rem] lg:flex">
            <nav aria-label="Explorar" className="space-y-1">
              {navigation.slice(0, 3).map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={pathname === item.href ? "page" : undefined}
                  className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm ${pathname === item.href ? "bg-selected text-accent" : "text-muted hover:bg-surface hover:text-foreground"}`}
                >
                  <item.icon className="size-4 shrink-0" />
                  {item.sideLabel}
                </Link>
              ))}
            </nav>
            <p className="text-subtle mt-8 mb-3 px-3 text-[0.625rem] tracking-[0.125rem]">
              SEUS JOGOS
            </p>
            <nav aria-label="Jogos" className="space-y-1">
              {categories.map((item) => (
                <Link
                  key={item.id}
                  href={`/explorar?categoria=${item.id}&idioma=pt`}
                  className={`flex min-h-11 items-center rounded-lg px-3 text-sm ${pathname === "/explorar" && category.id === item.id && params.get("categoria") !== "todas" ? "bg-selected text-accent" : "text-muted hover:bg-surface hover:text-foreground"}`}
                >
                  {item.name}
                </Link>
              ))}
            </nav>
            <p className="text-subtle mt-8 mb-3 px-3 text-[0.625rem] tracking-[0.125rem]">
              SEUS CANAIS
            </p>
            {entries.length ? (
              <div className="space-y-1">
                {entries.slice(0, 5).map((entry) => (
                  <Link
                    key={entry}
                    href="/seguindo"
                    className="text-muted flex min-h-11 items-center gap-2 overflow-hidden px-3 text-sm"
                  >
                    <Heart className="text-accent size-3 shrink-0" />
                    <span className="truncate">
                      {entry.slice(entry.indexOf(":") + 1)}
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-subtle px-3 text-xs leading-6">
                Siga seus canais favoritos e encontre-os aqui.
              </p>
            )}
            <footer className="mt-auto px-3 pt-28">
              <p className="text-[0.6875rem] leading-7 tracking-[0.09375rem]">
                UMA JANELA.
                <br />
                TODO O AO VIVO.
              </p>
              <p className="text-subtle mt-4 text-xs">Streamix © 2026</p>
            </footer>
          </aside>
        )}
        <div
          id="conteudo"
          className="min-w-0 pb-[calc(6rem+env(safe-area-inset-bottom))] lg:pb-0"
        >
          {children}
        </div>
      </div>
      <nav
        aria-label="Navegação mobile"
        className="border-control-border bg-surface fixed inset-x-0 bottom-0 z-30 flex min-h-[4.75rem] justify-around border-t pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        {navigation.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={pathname === item.href ? "page" : undefined}
            className={`flex min-h-[4.75rem] flex-1 flex-col items-center justify-center gap-2 text-[0.6875rem] ${pathname === item.href || (watching && item.href === "/explorar") ? "text-accent" : "text-muted"}`}
          >
            <item.icon className="size-[1.125rem]" />
            {item.label}
          </Link>
        ))}
      </nav>
    </>
  );
}
