import { Container } from "@/components/layout/Container";
import { PageBackground } from "@/components/layout/PageBackground";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <PageBackground
      src="/assets/backgrounds/dune.webp"
      className="supporting-page"
      position="center top"
    >
      <main className="flex min-h-[620px] items-center py-12 sm:py-20">
        <Container>
          <div className="cinema-panel mx-auto max-w-[900px] px-6 py-10 text-center sm:p-14">
            <h1 className="font-display text-[112px] leading-none text-accent sm:text-[160px]">
              404
            </h1>
            <h2 className="mt-4 font-display text-[34px] leading-tight sm:text-[48px]">
              THIS SCENE IS MISSING.
            </h2>
            <p className="mx-auto mt-5 max-w-[520px] font-sans text-base leading-8 text-white/80">
              The requested page or movie could not be found. Return home or
              browse movies to find your next screening.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Button href="/">Back to Home</Button>
              <Button href="/movies" variant="secondary">
                Browse Movies
              </Button>
            </div>
          </div>
        </Container>
      </main>
    </PageBackground>
  );
}
