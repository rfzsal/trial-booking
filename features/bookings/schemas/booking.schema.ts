import { z } from "zod";

const identifier = z.string().trim().min(1);

export const bookingRouteIdSchema = identifier;

export const checkoutSchema = z.object({
  trialClassId: identifier,
  studentId: identifier,
});

export const mockPaymentSchema = z.object({
  bookingId: identifier,
  result: z.enum(["success", "failure"]),
});
