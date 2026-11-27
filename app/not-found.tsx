import Link from "next/link";

export default function NotFound() {
  return (
    <main className="px-5 py-24 text-center">
      <p className="text-accent text-xs tracking-widest">FORA DA TRANSMISSÃO</p>
      <h1 className="mt-3 text-3xl font-bold">
        Essa página não foi encontrada.
      </h1>
      <Link
        href="/explorar"
        className="bg-accent text-accent-foreground mt-6 inline-flex min-h-11 items-center rounded-lg px-5 text-sm font-semibold"
      >
        Descobrir lives
      </Link>
    </main>
  );
}
