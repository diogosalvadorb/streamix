import { CircleUserRound, Heart, MonitorPlay, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Seu espaço" };

export default function ProfilePage() {
  return (
    <main className="mx-auto max-w-3xl p-5 lg:p-8">
      <p className="text-muted text-[0.6875rem] tracking-widest">
        SEU ESPAÇO NO STREAMIX
      </p>
      <h1 className="mt-2 text-[1.75rem] font-bold tracking-tight">
        O ao vivo do seu jeito.
      </h1>
      <section className="border-border bg-surface mt-8 rounded-xl border p-6">
        <div className="flex items-center gap-4">
          <span className="bg-avatar text-accent grid size-14 shrink-0 place-items-center rounded-full text-xl font-semibold">
            <CircleUserRound aria-hidden="true" className="size-6" />
          </span>
          <div>
            <h2 className="text-lg font-semibold">Perfil local</h2>
            <p className="text-muted mt-1 text-sm">
              Sua seleção, salva neste navegador.
            </p>
          </div>
        </div>
        <p className="text-muted mt-6 text-sm leading-7">
          Você pode descobrir transmissões e seguir canais sem criar uma conta.
          Seus favoritos ficam neste dispositivo e não são sincronizados entre
          navegadores.
        </p>
        <Link
          href="/seguindo"
          className="bg-accent text-accent-foreground mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-sm font-semibold"
        >
          <Heart className="size-4" />
          Ver canais seguindo
        </Link>
      </section>
      <section className="border-border bg-surface mt-5 rounded-xl border p-6">
        <h2 className="flex items-center gap-2 font-semibold">
          <MonitorPlay className="text-accent size-5" />
          Uma janela. Todo o ao vivo.
        </h2>
        <p className="text-muted mt-3 text-sm leading-7">
          O player e o chat são fornecidos pelas plataformas de origem. Para
          conversar, use sua conta da Twitch, YouTube ou Kick diretamente no
          serviço.
        </p>
      </section>
      <p className="text-muted mt-6 flex items-start gap-2 text-xs leading-6">
        <ShieldCheck className="text-accent mt-1 size-4 shrink-0" />O Streamix
        não solicita nem armazena senhas das suas contas de streaming.
      </p>
    </main>
  );
}
