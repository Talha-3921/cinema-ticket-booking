export interface SkeletonProps {
  className?: string;
}

/** Decorative placeholder: the containing loading view announces its status once. */
export function Skeleton({ className = "" }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-control bg-control motion-reduce:animate-none ${className}`}
    />
  );
}
