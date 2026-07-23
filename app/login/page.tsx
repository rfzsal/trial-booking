import { redirect } from "next/navigation";

import { LoginForm } from "@/components/auth/login-form";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";

export default async function LoginPage() {
  const user = await getCurrentUser();

  if (user) {
    redirect(user.role === "TEACHER" ? "/app" : "/");
  }

  const accounts = await prisma.user.findMany({
    select: {
      username: true,
      displayName: true,
      role: true,
    },
    orderBy: [{ role: "asc" }, { displayName: "asc" }],
  });

  return (
    <main className="centered-page">
      <section className="panel">
        <p className="eyebrow">Trial Booking</p>
        <h1>Choose your view</h1>
        <p className="muted">
          Pick a parent or teacher account to enter the demo.
        </p>
        <LoginForm accounts={accounts} />
      </section>
    </main>
  );
}
