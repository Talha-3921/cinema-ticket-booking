import type { Metadata } from "next";
import { Suspense } from "react";
import { PageBackground } from "@/components/layout/PageBackground";
import { ConfirmationClient } from "@/components/booking/ConfirmationClient";

export const metadata: Metadata = {
  title: "Booking Confirmation",
  description:
    "View your confirmed mock cinema booking, copy its booking ID and print a simulated digital ticket.",
};
interface ConfirmationPageProps {
  searchParams: Promise<{ bookingId?: string | string[] }>;
}
export default function ConfirmationPage({
  searchParams,
}: ConfirmationPageProps) {
  return (
    <PageBackground
      src="/assets/backgrounds/dune.webp"
      preload
      lockOnScroll
      className="confirmation-page"
    >
      <Suspense
        fallback={
          <main className="confirmation-recovery" role="status">
            <p>Loading your mock ticket…</p>
          </main>
        }
      >
        <ConfirmedBooking searchParams={searchParams} />
      </Suspense>
    </PageBackground>
  );
}

async function ConfirmedBooking({ searchParams }: ConfirmationPageProps) {
  const { bookingId } = await searchParams;
  return (
    <ConfirmationClient
      bookingId={typeof bookingId === "string" ? bookingId : undefined}
    />
  );
}
