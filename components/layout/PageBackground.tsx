import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
export interface PageBackgroundProps {
  src: string;
  children?: ReactNode;
  position?: CSSProperties["objectPosition"];
  overlay?: string | false;
  preload?: boolean;
  className?: string;
  lockOnScroll?: boolean;
  sizes?: string;
}
export function PageBackground({
  src,
  children,
  position = "center",
  overlay = "linear-gradient(180deg, rgba(255,255,255,.3) 0%, rgba(0,0,0,.3) 51.481%)",
  preload = false,
  className = "",
  lockOnScroll = false,
  sizes = "100vw",
}: PageBackgroundProps) {
  const artwork = (
    <>
      <Image
        src={src}
        alt=""
        fill
        sizes={sizes}
        preload={preload}
        className="object-cover"
        style={{ objectPosition: position }}
      />
      {overlay && (
        <div className="absolute inset-0" style={{ background: overlay }} />
      )}
    </>
  );
  return (
    <div className={`relative isolate min-h-screen bg-background ${className}`}>
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 -z-10 ${lockOnScroll ? "overflow-clip" : "overflow-hidden"}`}
      >
        {lockOnScroll ? (
          <div className="page-background-artwork">{artwork}</div>
        ) : (
          artwork
        )}
      </div>
      {children}
    </div>
  );
}
