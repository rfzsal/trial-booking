"use server";

import { redirect } from "next/navigation";

import { loginSchema } from "@/features/auth/schemas/auth.schema";
import {
  loginWithMockAccount,
  logoutCurrentUser,
} from "@/features/auth/services/auth.service";
import type { ActionState } from "@/shared/contracts/action-state";
import { isApplicationError } from "@/shared/errors/application-error";

export type LoginState = ActionState;

export async function login(
  _previousState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    username: formData.get("username"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message };
  }

  let destination: "/" | "/app";

  try {
    const user = await loginWithMockAccount(parsed.data.username);
    destination = user.role === "TEACHER" ? "/app" : "/";
  } catch (error) {
    if (isApplicationError(error)) {
      return { error: error.message };
    }
    throw error;
  }

  redirect(destination);
}

export async function logout() {
  await logoutCurrentUser();
  redirect("/login");
}
