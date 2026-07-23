import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center p-6">
      <section className="w-full max-w-md rounded-xl border border-zinc-300 bg-white p-8 text-center shadow-[0_8px_30px_rgb(0_0_0/0.06)]">
        <p className="mb-2 text-[13px] font-bold tracking-[0.08em] text-zinc-500 uppercase">
          404
        </p>
        <h1 className="text-[28px] leading-tight font-bold">
          Page not found
        </h1>
        <p className="my-5 leading-6 text-zinc-500">
          The page or record you requested is not available.
        </p>
        <ButtonLink href="/">Back to classes</ButtonLink>
      </section>
    </main>
  );
}
