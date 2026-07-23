import type { MockAccount } from "@/features/auth/contracts";
import { CenteredPage, Eyebrow, Panel } from "@/components/ui/layout";
import { LoginForm } from "@/features/auth/views/login-form";

export function LoginPageView({ accounts }: { accounts: MockAccount[] }) {
  return (
    <CenteredPage>
      <Panel>
        <Eyebrow>Trial Booking</Eyebrow>
        <h1 className="text-[28px] leading-tight font-bold">
          Choose your view
        </h1>
        <p className="mt-2.5 mb-6 leading-6 text-zinc-500">
          Pick a parent or teacher account to enter the demo.
        </p>
        <LoginForm accounts={accounts} />
      </Panel>
    </CenteredPage>
  );
}
