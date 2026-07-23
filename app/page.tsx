import { redirect } from "next/navigation";

import { logout } from "@/lib/auth/actions";
import { getCurrentUser } from "@/lib/auth/session";

export default async function ParentHome() {
  const user = await getCurrentUser();

  if (!user) redirect("/login");
  if (user.role === "TEACHER") redirect("/app");

  return (
    <main className="centered-page">
      <section className="panel">
        <p className="eyebrow">Parent home</p>
        <h1>Welcome, {user.displayName}</h1>
        <p className="muted">You are signed in as {user.username}.</p>
        <form action={logout}>
          <button type="submit" className="secondary-button">
            Sign out
          </button>
        </form>
      </section>
    </main>
  );
}

