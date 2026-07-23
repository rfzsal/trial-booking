export function EmptyState({
  description,
  title,
}: {
  description: string;
  title: string;
}) {
  return (
    <section className="rounded-2xl border border-dashed border-zinc-300 bg-white/55 px-6 py-16 text-center">
      <h2 className="mb-2 text-xl font-bold">{title}</h2>
      <p className="text-zinc-500">{description}</p>
    </section>
  );
}
