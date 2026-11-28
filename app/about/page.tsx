import type { Metadata } from "next";
import { Container } from "@/components/layout/Container";
import { PageBackground } from "@/components/layout/PageBackground";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = {
  title: "About",
  description:
    "Learn about Newxlist, a university frontend project exploring movie discovery, seat selection and digital cinema tickets with mock data.",
};

const features = [
  {
    title: "Movie discovery",
    description:
      "Explore movie artwork, genres, running times and age ratings to find your next cinema experience.",
  },
  {
    title: "Seat selection",
    description:
      "The planned booking flow lets you choose a cinema, showtime and available seats before reviewing your booking.",
  },
  {
    title: "Digital tickets",
    description:
      "The planned digital ticket brings your movie, showtime, seats and booking reference together in one place.",
  },
];

export default function About() {
  return (
    <PageBackground
      src="/assets/backgrounds/dune.webp"
      className="supporting-page"
      position="center top"
    >
      <main className="py-12 sm:py-20">
        <Container>
          <div className="cinema-panel mx-auto max-w-[1120px] p-6 sm:p-10 lg:p-14">
            <h1 className="font-display text-[44px] leading-[1.05] tracking-normal sm:text-[64px]">
              BEYOND THE SCREEN.
            </h1>
            <p className="mt-6 max-w-[760px] font-sans text-base leading-8 text-white/80 sm:text-lg">
              Newxlist brings the cinema journey into one clear experience:
              discover a film, choose your seats and keep your ticket ready for
              the big screen.
            </p>
            <div className="about-features mt-10">
              <SectionHeading title="THE CINEMA JOURNEY" />
              <p className="mt-4 max-w-[760px] font-sans text-sm leading-7 text-white/80">
                Our purpose is to make each step of cinema ticket booking easy
                to understand, from the first movie choice to the final booking
                summary.
              </p>
              <dl className="mt-6 grid gap-6 md:grid-cols-3">
                {features.map((feature) => (
                  <div
                    key={feature.title}
                    className="border-t-2 border-primary pt-4 font-sans"
                  >
                    <dt className="text-base font-medium text-white">
                      {feature.title}
                    </dt>
                    <dd className="mt-3 text-sm leading-7 text-white/80">
                      {feature.description}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
            <aside
              aria-label="Student project disclaimer"
              className="mt-10 rounded-control border border-card-border bg-card p-5 font-sans text-sm leading-7 text-white/80"
            >
              <p className="font-medium text-white">
                A university frontend project
              </p>
              <p className="mt-2">
                Created for CS4032 Web Programming, Assignment 3, Topic 37:
                Cinema Ticket Booking. This application uses mock data. Booking
                and ticket features are planned for later phases; no real
                reservations, payments or authentication are provided.
              </p>
            </aside>
          </div>
        </Container>
      </main>
    </PageBackground>
  );
}
