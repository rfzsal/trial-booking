"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui/button";

export default function ErrorPage({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    console.error("Unexpected application error", {
      digest: error.digest,
      message: error.message,
    });
  }, [error]);

  return (
    <main className="grid min-h-screen place-items-center p-6">
      <section className="w-full max-w-md rounded-xl border border-zinc-300 bg-white p-8 text-center shadow-[0_8px_30px_rgb(0_0_0/0.06)]">
        <p className="mb-2 text-[13px] font-bold tracking-[0.08em] text-zinc-500 uppercase">
          Trial Booking
        </p>
        <h1 className="text-[28px] leading-tight font-bold">
          Something went wrong
        </h1>
        <p className="my-5 leading-6 text-zinc-500">
          The request could not be completed. You can safely try again.
        </p>
        <Button type="button" onClick={() => unstable_retry()}>
          Try again
        </Button>
      </section>
    </main>
  );
}
