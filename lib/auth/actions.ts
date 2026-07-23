"use server";

import { redirect } from "next/navigation";

import { createSession, deleteSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";

export type LoginState = { error?: string };

export async function login(
  _previousState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const username = formData.get("username");

  if (typeof username !== "string") {
    return { error: "Choose an account to continue." };
  }

  const normalizedUsername = username.trim().toLowerCase();
  if (!normalizedUsername) {
    return { error: "Choose an account to continue." };
  }

  const user = await prisma.user.findUnique({
    where: { username: normalizedUsername },
  });

  if (!user) {
    return { error: "That mock account is no longer available." };
  }

  await createSession(user.id);
  redirect(user.role === "TEACHER" ? "/app" : "/");
}

export async function logout() {
  await deleteSession();
  redirect("/login");
}
