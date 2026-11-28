"use client";
import Image from "next/image";
import { useRef } from "react";
import { IconButton } from "@/components/ui/IconButton";
import type { Movie } from "@/types";
export interface MockTrailerProps {
  movie: Movie;
}
export function MockTrailer({ movie }: MockTrailerProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <IconButton
        label={`Open mock trailer preview for ${movie.title}`}
        className="detail-play"
        onClick={() => dialog.current?.showModal()}
      >
        <Image
          src="/assets/icons/detail-play.svg"
          alt=""
          width={53}
          height={54}
        />
      </IconButton>
      <dialog
        ref={dialog}
        aria-labelledby="mock-trailer-title"
        className="detail-trailer-dialog"
      >
        <h2 id="mock-trailer-title" className="font-display text-3xl">
          MOCK TRAILER PREVIEW
        </h2>
        <Image
          src={movie.backdrop}
          alt={`Preview artwork for ${movie.title}`}
          width={960}
          height={540}
          className="my-5 h-auto w-full rounded-control"
        />
        <p className="text-sm leading-7">
          {movie.title} — {movie.tagline}
        </p>
        <p className="mt-2 text-sm leading-7">
          No trailer video was supplied. This is a still-image demonstration
          preview.
        </p>
        <form method="dialog">
          <button className="mt-5 rounded-control bg-primary px-6 py-3">
            Close preview
          </button>
        </form>
      </dialog>
    </>
  );
}
