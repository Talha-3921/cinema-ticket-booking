import Image from "next/image";
import Link from "next/link";
import type { Movie } from "@/types";
import { formatDuration } from "@/lib/format";
export interface MovieCardProps {
  movie: Movie;
  href?: string;
  className?: string;
}
export function MovieCard({ movie, href, className = "" }: MovieCardProps) {
  const art = (
    <>
      <Image
        src={movie.artwork}
        alt={movie.artworkAlt}
        fill
        sizes="435px"
        className="object-cover"
      />
      <h3
        style={{ top: 124 + (movie.titleOffsetY ?? 0) }}
        className="absolute left-[26px] font-sans text-[15px] font-medium leading-[34px] text-white"
      >
        {movie.title} ({movie.year})
      </h3>
    </>
  );
  return (
    <article
      className={`movie-card-shell relative h-card w-card shrink-0 ${className}`}
    >
      <div className="movie-card-content relative h-card w-card rounded-card border-2 border-card-border bg-card font-sans">
        {href ? (
          <Link
            href={href}
            className="absolute left-[24px] top-[27px] h-[166px] w-[435px] overflow-hidden rounded-artwork border border-black"
          >
            {art}
          </Link>
        ) : (
          <div className="absolute left-[24px] top-[27px] h-[166px] w-[435px] overflow-hidden rounded-artwork border border-black">
            {art}
          </div>
        )}
        <Image
          src="/assets/icons/card-rating.svg"
          alt="Star"
          width={43}
          height={44}
          className="absolute left-[394px] top-[137px] h-[43.768px] w-[43px]"
        />
        <dl className="absolute left-[33px] top-[204px] h-[50px] w-[418px] text-[12px] font-medium leading-[34px] text-muted">
          {[
            { label: "Genre", value: movie.genre, left: 0 },
            {
              label: "Duration",
              value: formatDuration(movie.durationMinutes),
              left: 170,
            },
            { label: "Age Rating", value: movie.ageRating, left: 352 },
          ].map((item) => (
            <div
              key={item.label}
              style={{ left: item.left }}
              className="absolute top-0 whitespace-nowrap"
            >
              <dt>{item.label}</dt>
              <dd className="absolute top-[16px] text-[14px] font-light text-accent">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </article>
  );
}
