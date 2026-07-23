"use server";

import { redirect } from "next/navigation";

import { verifyPassword } from "@/lib/auth/password";
import { createSession, deleteSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";

export type LoginState = { error?: string };

export async function login(
  _previousState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const username = formData.get("username");
  const password = formData.get("password");

  if (typeof username !== "string" || typeof password !== "string") {
    return { error: "Enter your username and password." };
  }

  const normalizedUsername = username.trim().toLowerCase();
  if (!normalizedUsername || !password) {
    return { error: "Enter your username and password." };
  }

  const user = await prisma.user.findUnique({
    where: { username: normalizedUsername },
  });

  if (!user || !(await verifyPassword(password, user.password))) {
    return { error: "Invalid username or password." };
  }

  await createSession(user.id);
  redirect(user.role === "TEACHER" ? "/app" : "/");
}

export async function logout() {
  await deleteSession();
  redirect("/login");
}

