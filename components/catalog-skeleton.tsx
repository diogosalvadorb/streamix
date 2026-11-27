export function CatalogSkeleton() {
  return (
    <div
      role="status"
      aria-label="Carregando transmissões"
      className="space-y-6 p-5 motion-safe:animate-pulse lg:p-8"
    >
      <div className="bg-surface h-14 w-3/4 rounded-lg" />
      <div className="bg-category h-44 rounded-xl" />
      <div className="bg-surface h-11 w-2/3 rounded-lg" />
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 12 }, (_, index) => (
          <div key={index}>
            <div className="bg-surface aspect-video rounded-xl" />
            <div className="bg-surface mt-3 h-12 rounded-lg" />
          </div>
        ))}
      </div>
      <span className="sr-only">Carregando…</span>
    </div>
  );
}
