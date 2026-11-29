import type { PaymentMethod } from "@/types";

/** Mock choices only. No card numbers, wallet credentials or payment processing. */
export const paymentMethods: PaymentMethod[] = [
  { id: "payment-card", kind: "card", label: "Card Payment (mock)" },
  { id: "payment-wallet", kind: "wallet", label: "Digital Wallet (mock)" },
  { id: "payment-cash", kind: "cash", label: "Cash at Cinema (mock)" },
];
