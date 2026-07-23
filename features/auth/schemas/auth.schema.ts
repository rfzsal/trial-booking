import { z } from "zod";

export const loginSchema = z.object({
  username: z
    .string({ error: "Choose an account to continue." })
    .trim()
    .min(1, "Choose an account to continue.")
    .transform((username) => username.toLowerCase()),
});
