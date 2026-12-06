import { z } from "zod";
import { objectId, publicId } from "@/lib/db/contracts";
import { isPakistaniMobile } from "@/lib/checkout-validation";

export const bookingSeatsInput = z.array(objectId).min(1).max(160).transform(ids => ids.map(id => id.toLowerCase()))
  .refine(ids => new Set(ids).size === ids.length, "Each seat may only be selected once.");

export const bookingInput = z.strictObject({
  showtimeId: publicId,
  seatIds: bookingSeatsInput,
  requestId: z.uuid().toLowerCase(),
  customer: z.strictObject({
    fullName: z.string().trim().min(1).max(100),
    email: z.string().trim().pipe(z.email().max(254)).transform(email => email.toLowerCase()),
    phone: z.string().trim().max(32).refine(isPakistaniMobile, "Enter a valid Pakistani mobile number."),
  }),
  paymentMethodId: z.enum(["payment-card", "payment-wallet", "payment-cash"]),
});

export const cancelInput = z.strictObject({ status: z.literal("cancelled") });
const pagination = {
  page: z.coerce.number().int().min(1).max(10000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(25),
};
export const bookingQuery = z.strictObject({
  ...pagination,
  status: z.enum(["CONFIRMED", "CANCELLED", "PENDING"]).optional(),
});
export const adminBookingQuery = bookingQuery.extend({ q: z.string().trim().max(120).optional() });
export type BookingInput = z.infer<typeof bookingInput>;
