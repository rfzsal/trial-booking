import "server-only";

import { createHash, randomBytes } from "crypto";
import { cookies } from "next/headers";
import { cache } from "react";

import type { CurrentUser } from "@/features/auth/contracts";
import {
  createSessionRecord,
  deleteSessionRecord,
  findMockUserByUsername,
  findSessionUser,
  listMockAccounts,
} from "@/features/auth/data/auth.repository";
import { ApplicationError } from "@/shared/errors/application-error";

const SESSION_COOKIE = "trial_booking_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7;

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const session = await findSessionUser(hashToken(token));
  if (!session || session.expiresAt <= new Date()) return null;

  return session.user;
});

export async function requireParent() {
  const user = await getCurrentUser();
  if (!user) {
    throw new ApplicationError("UNAUTHENTICATED", "Please sign in again.");
  }
  if (user.role !== "PARENT") {
    throw new ApplicationError(
      "FORBIDDEN",
      "Only parent accounts can perform this action.",
    );
  }
  return user;
}

export async function requireTeacher() {
  const user = await getCurrentUser();
  if (!user) {
    throw new ApplicationError("UNAUTHENTICATED", "Please sign in again.");
  }
  if (user.role !== "TEACHER") {
    throw new ApplicationError(
      "FORBIDDEN",
      "Only teacher accounts can perform this action.",
    );
  }
  return user;
}

export async function getMockAccounts() {
  return listMockAccounts();
}

export async function loginWithMockAccount(username: string) {
  const user = await findMockUserByUsername(username);
  if (!user) {
    throw new ApplicationError(
      "NOT_FOUND",
      "That mock account is no longer available.",
    );
  }

  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_DURATION_SECONDS * 1000);

  await createSessionRecord({
    tokenHash: hashToken(token),
    userId: user.id,
    expiresAt,
  });

  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DURATION_SECONDS,
  });

  return user;
}

export async function logoutCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;

  if (token) {
    await deleteSessionRecord(hashToken(token));
  }

  cookieStore.delete(SESSION_COOKIE);
}
