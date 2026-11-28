import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: "primary" | "secondary";
  href?: string;
}
export function Button({
  children,
  variant = "primary",
  href,
  className = "",
  ...props
}: ButtonProps) {
  const classes = `inline-flex h-[51px] min-w-[230px] items-center justify-center rounded-control px-6 font-suisse text-[20px] leading-[34px] text-white focus-visible:outline-2 focus-visible:outline-white disabled:opacity-50 ${variant === "primary" ? "bg-primary" : "bg-black"} ${className}`;
  if (href)
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  return (
    <button type="button" className={classes} {...props}>
      {children}
    </button>
  );
}
