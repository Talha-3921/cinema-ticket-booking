import { Skeleton } from "@/components/ui/Skeleton";

export function MovieCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="movie-card-skeleton shrink-0 rounded-card border-2 border-card-border bg-card"
    >
      <Skeleton className="skeleton-artwork rounded-artwork" />
      <div className="mx-[7%] mt-[6%] flex justify-between gap-4">
        {[0, 1, 2].map((column) => (
          <div key={column} className="w-1/5">
            <Skeleton className="h-3 w-full" />
            <Skeleton className="mt-2 h-3 w-3/4" />
          </div>
        ))}
      </div>
    </div>
  );
}
