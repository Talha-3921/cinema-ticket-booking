import { Container } from "@/components/layout/Container";
import { Skeleton } from "@/components/ui/Skeleton";
import { MovieCardSkeleton } from "./MovieCardSkeleton";

export interface MovieLoadingStateProps {
  label?: string;
}

export function MovieLoadingState({
  label = "Loading page…",
}: MovieLoadingStateProps) {
  return (
    <main
      role="status"
      aria-busy="true"
      className="min-h-[650px] bg-background py-12 sm:py-20"
    >
      <span className="sr-only">{label}</span>
      <Container>
        <div aria-hidden="true">
          <Skeleton className="h-12 w-3/4 max-w-[485px]" />
          <Skeleton className="mt-4 h-5 w-2/3 max-w-[326px]" />
        </div>
        <div className="mt-[29px] flex gap-[44px] overflow-hidden">
          {[0, 1, 2].map((slot) => (
            <MovieCardSkeleton key={slot} />
          ))}
        </div>
      </Container>
    </main>
  );
}
