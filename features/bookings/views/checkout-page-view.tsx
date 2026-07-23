import { BackLink } from "@/components/ui/back-link";
import { Badge } from "@/components/ui/badge";
import { Eyebrow } from "@/components/ui/layout";
import type { CheckoutPageModel } from "@/features/bookings/contracts";
import { CheckoutForm } from "@/features/bookings/views/checkout-form";

export function CheckoutPageView({ model }: { model: CheckoutPageModel }) {
  return (
    <main className="min-h-screen bg-[#f7f7f5] px-5 py-12 max-sm:px-3 max-sm:py-5">
      <section className="mx-auto w-full max-w-170 rounded-[18px] border border-zinc-300 bg-white p-7 shadow-[0_16px_50px_rgb(24_24_27/0.07)] max-sm:rounded-[14px] max-sm:p-5">
        <BackLink href="/" className="mb-5.5">
          ← Back to classes
        </BackLink>

        <div
          className="mb-7 grid min-h-47.5 place-items-center rounded-[13px] bg-linear-to-br from-[#d7f0f2] via-[#e7ddf7] to-[#fadde4] text-[13px] font-extrabold tracking-[0.18em] text-zinc-900/50 max-sm:min-h-34"
          aria-hidden="true"
        >
          <span>TRIAL CLASS</span>
        </div>

        <div className="flex items-start justify-between gap-5 max-sm:grid">
          <div>
            <Eyebrow>Checkout</Eyebrow>
            <h1 className="text-[28px] leading-tight font-bold">
              {model.title}
            </h1>
            <p className="mt-2.5 leading-6 text-zinc-500">
              {model.formattedStartsAt}
            </p>
          </div>
          <Badge>
            {model.availableSeats} of {model.capacity} seats left
          </Badge>
        </div>

        <div className="my-6.5 h-px bg-zinc-300" />

        <div className="mb-6 flex items-start justify-between gap-5">
          <span>Trial class</span>
          <strong>{model.formattedPrice}</strong>
        </div>

        <CheckoutForm
          trialClassId={model.trialClassId}
          students={model.students}
          soldOut={model.soldOut}
        />
      </section>
    </main>
  );
}
