import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountGate } from "@/components/auth/AccountGate";
import { PageBackground } from "@/components/layout/PageBackground";
import { CheckoutClient } from "@/components/booking/CheckoutClient";

export const metadata: Metadata = {
  title: "Checkout",
  description:
    "Complete your customer details, choose a mock payment method and confirm your cinema seat booking.",
};
export default function CheckoutPage() {
  return (
    <PageBackground
      src="/assets/backgrounds/dune.webp"
      preload
      className="checkout-page"
    >
      <Suspense fallback={<p role="status" className="account-status">Loading checkout…</p>}>
        <AccountGate path="/checkout"><CheckoutClient preview /></AccountGate>
      </Suspense>
    </PageBackground>
  );
}
