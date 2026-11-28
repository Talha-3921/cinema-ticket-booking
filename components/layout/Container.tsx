import type { HTMLAttributes } from "react";
export interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
}
export function Container({ className = "", ...props }: ContainerProps) {
  return (
    <div
      className={`mx-auto w-full max-w-[1920px] px-5 lg:px-[69px] ${className}`}
      {...props}
    />
  );
}
