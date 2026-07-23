import "server-only";

import { prisma } from "@/infrastructure/database/prisma";

export async function findMockUserByUsername(username: string) {
  return prisma.user.findUnique({
    where: { username },
    select: {
      id: true,
      displayName: true,
      role: true,
    },
  });
}

export async function listMockAccounts() {
  return prisma.user.findMany({
    select: {
      username: true,
      displayName: true,
      role: true,
    },
    orderBy: [{ role: "asc" }, { displayName: "asc" }],
  });
}

export async function createSessionRecord(input: {
  tokenHash: string;
  userId: string;
  expiresAt: Date;
}) {
  await prisma.session.create({ data: input });
}

export async function deleteSessionRecord(tokenHash: string) {
  await prisma.session.deleteMany({ where: { tokenHash } });
}

export async function findSessionUser(tokenHash: string) {
  return prisma.session.findUnique({
    where: { tokenHash },
    select: {
      expiresAt: true,
      user: {
        select: {
          id: true,
          displayName: true,
          role: true,
        },
      },
    },
  });
}
