import "server-only";

import { z } from "zod";

const environmentSchema = z.object({
  DATABASE_URL: z.string().trim().min(1, "DATABASE_URL is required."),
});

const result = environmentSchema.safeParse({
  DATABASE_URL: process.env.DATABASE_URL,
});

if (!result.success) {
  throw new Error(
    `Invalid server environment: ${result.error.issues
      .map((issue) => issue.message)
      .join(" ")}`,
  );
}

export const env = Object.freeze(result.data);
