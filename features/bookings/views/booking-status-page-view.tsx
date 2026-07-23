import { BackLink } from "@/components/ui/back-link";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/layout";
import type { BookingStatusPageModel } from "@/features/bookings/contracts";
import { PaymentPanel } from "@/features/bookings/views/payment-panel";

export function BookingStatusPageView({
  model,
}: {
  model: BookingStatusPageModel;
}) {
  return (
    <main className="min-h-screen bg-[#f7f7f5] px-5 py-12 max-sm:px-3 max-sm:py-5">
      <section className="mx-auto w-full max-w-170 rounded-[18px] border border-zinc-300 bg-white p-7 shadow-[0_16px_50px_rgb(24_24_27/0.07)] max-sm:rounded-[14px] max-sm:p-5">
        <BackLink href="/" className="mb-5.5">
          ← Back to classes
        </BackLink>

        <div
          className="mb-7 grid min-h-32.5 place-items-center rounded-[13px] bg-linear-to-br from-[#fff3b0] via-[#fdecc8] to-[#fadde4] text-[13px] font-extrabold tracking-[0.18em] text-zinc-900/50"
          aria-hidden="true"
        >
          <span>BOOKING DETAILS</span>
        </div>

        <div className="flex items-start justify-between gap-5 max-sm:grid">
          <div>
            <Eyebrow>Booking status</Eyebrow>
            <h1 className="text-[28px] leading-tight font-bold">
              {model.classTitle}
            </h1>
          </div>
          <Badge tone={model.status.tone}>{model.status.label}</Badge>
        </div>

        <p className="mt-3 mb-6.5 leading-6 text-zinc-500">
          {model.status.description}
        </p>

        <dl className="border-y border-zinc-300">
          <DetailRow label="Child">{model.childName}</DetailRow>
          <DetailRow label="Class date">
            {model.formattedStartsAt}
          </DetailRow>
          <DetailRow label="Booking reference" mono>
            {model.bookingId}
          </DetailRow>
          <DetailRow label="Amount">{model.formattedPrice}</DetailRow>
          <DetailRow label="Latest payment">
            {model.latestPayment}
          </DetailRow>
        </dl>

        <PaymentPanel
          bookingId={model.bookingId}
          expiresAt={model.expiresAt}
          pending={model.pending}
        />

        {model.showBackButton ? (
          <ButtonLink href="/" variant="secondary" className="mt-4 w-full">
            BACK TO CLASSES
          </ButtonLink>
        ) : null}
      </section>
    </main>
  );
}

function DetailRow({
  children,
  label,
  mono = false,
}: {
  children: string;
  label: string;
  mono?: boolean;
}) {
  return (
    <div className="grid grid-cols-[140px_1fr] gap-4.5 border-b border-zinc-200 py-3.5 last:border-0 max-sm:grid-cols-1 max-sm:gap-1">
      <dt className="text-zinc-500">{label}</dt>
      <dd
        className={`m-0 text-right font-semibold max-sm:text-left ${
          mono ? "[overflow-wrap:anywhere] font-mono text-[13px]" : ""
        }`}
      >
        {children}
      </dd>
    </div>
  );
}
