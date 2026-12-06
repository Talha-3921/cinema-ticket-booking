import Image from "next/image";
import Link from "next/link";
import { Container } from "./Container";
import { navigation } from "@/data/navigation";

export interface FooterProps {
  className?: string;
}

export function Footer({ className = "" }: FooterProps) {
  return (
    <footer className={`site-footer ${className}`}>
      <Container>
        <div className="flex flex-wrap items-center justify-between gap-6">
          <Link href="/" aria-label="Newxlist home">
            <Image
              src="/assets/branding/newxlist-logo.png"
              alt="Newxlist"
              width={36}
              height={36}
              className="brand-image"
            />
          </Link>
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap gap-x-6 gap-y-3"
          >
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="hover:underline focus-visible:underline"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="mt-4 flex flex-wrap justify-between gap-2 text-[12px] leading-5 text-muted">
          <p>© 2026 Newxlist. CS4032 Semester Project · Group 8 · Topic 37.</p>
          <p>
            Student project. Demonstration only; no real tickets or payments.
          </p>
        </div>
      </Container>
    </footer>
  );
}
