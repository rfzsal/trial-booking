import { redirect } from "next/navigation";

import { LoginForm } from "@/components/auth/login-form";
import { getCurrentUser } from "@/lib/auth/session";

export default async function LoginPage() {
  const user = await getCurrentUser();

  if (user) {
    redirect(user.role === "TEACHER" ? "/app" : "/");
  }

  return (
    <main className="centered-page">
      <section className="panel">
        <p className="eyebrow">Trial Booking</p>
        <h1>Sign in</h1>
        <p className="muted">Use your parent or teacher account.</p>
        <LoginForm />
      </section>
    </main>
  );
}

