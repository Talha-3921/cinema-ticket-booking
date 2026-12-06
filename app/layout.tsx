import type { Metadata } from "next";
import { Suspense } from "react";
import { Alatsi, Poppins } from "next/font/google";
import "./globals.css";
import { SessionNavbar } from "@/components/layout/SessionNavbar";
import { Footer } from "@/components/layout/Footer";
import { BookingProvider } from "@/context/BookingContext";
const alatsi = Alatsi({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-alatsi",
  display: "swap",
});
const poppins = Poppins({
  weight: ["300", "400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-poppins",
  display: "swap",
});
export const metadata: Metadata = {
  title: {
    default: "Newxlist | Cinema Ticket Booking",
    template: "%s | Newxlist",
  },
  description:
    "Explore cinema listings and a demonstration ticket booking experience. CS4032 Assignment 3, Topic 37: Cinema Ticket Booking.",
};
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${alatsi.variable} ${poppins.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <BookingProvider persistMockTickets={false}>
          <Suspense fallback={<div className="site-navbar" aria-hidden="true" />}><SessionNavbar /></Suspense>
          <div id="page-content" tabIndex={-1} className="flex flex-1 flex-col">
            {children}
          </div>
          <Footer />
        </BookingProvider>
      </body>
    </html>
  );
}
