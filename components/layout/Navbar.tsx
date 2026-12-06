"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { navigation, mockLocations } from "@/data/navigation";
import { logoutAction } from "@/app/auth-actions";

export interface NavbarProps {
  className?: string;
  account?: { name: string; role: "USER" | "ADMIN" } | null;
}

export function Navbar({ className = "", account }: NavbarProps) {
  const pathname = usePathname();
  const [light, setLight] = useState(false);
  const [location, setLocation] = useState<string>("Islamabad");
  const [profileOpen, setProfileOpen] = useState(false);

  function toggleTheme() {
    const next = !light;
    setLight(next);
    document.documentElement.dataset.theme = next ? "light" : "figma";
  }

  return (
    <header className={`site-navbar ${className}`}>
      <Link href="#page-content" className="skip-link">
        Skip to content
      </Link>
      <Link href="/" aria-label="Newxlist home" className="brand-link">
        <Image
          src="/assets/branding/newxlist-logo.png"
          alt="Newxlist"
          width={50}
          height={50}
          className="brand-image"
        />
      </Link>
      <nav aria-label="Main navigation" className="nav-capsule">
        {navigation.map((item, index) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href ||
                pathname.startsWith(`${item.href}/`) ||
                (item.href === "/movies" &&
                  (pathname.startsWith("/booking/") ||
                    pathname === "/checkout" ||
                    pathname === "/confirmation"));
          return (
            <Link
              key={item.href}
              href={item.href}
              title={item.label}
              aria-label={item.label}
              aria-current={active ? "page" : undefined}
              className="nav-item"
              style={{ left: 12 + index * 81 }}
            >
              <Image
                src={item.icon}
                alt=""
                width={24}
                height={24}
                className={active ? "nav-glyph nav-glyph-active" : "nav-glyph"}
              />
            </Link>
          );
        })}
      </nav>
      <div className="nav-controls">
        <IconButton
          label={light ? "Use original dark theme" : "Use light theme"}
          aria-pressed={light}
          onClick={toggleTheme}
          className="nav-small-control"
        >
          <Image
            src="/assets/icons/nav-moon.svg"
            alt=""
            width={18}
            height={18}
          />
        </IconButton>
        <Button variant="secondary" href={account ? "/dashboard" : "/login"} className="nav-sign-in">
          {account ? "Dashboard" : "Sign In"}
        </Button>
        <label className="nav-location">
          <span className="sr-only">Select mock cinema location</span>
          <Image
            src="/assets/icons/nav-location.svg"
            alt=""
            width={8}
            height={10}
          />
          <select
            value={location}
            onChange={(event) => setLocation(event.target.value)}
          >
            {mockLocations.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
          <Image
            src="/assets/icons/nav-chevron.svg"
            alt=""
            width={8}
            height={5}
          />
        </label>
        <div className="profile-wrapper">
          <IconButton
            label="Open account menu"
            aria-expanded={profileOpen}
            aria-controls={profileOpen ? "account-menu" : undefined}
            onClick={() => setProfileOpen(!profileOpen)}
            className="nav-small-control overflow-hidden"
          >
            <Image
              src="/assets/branding/mock-profile.png"
              alt=""
              width={30}
              height={29}
              className="h-[29px] w-[30px] object-cover"
            />
          </IconButton>
          {profileOpen && (
            <div
              id="account-menu"
              className="profile-panel"
              onKeyDown={(event) => {
                if (event.key === "Escape") setProfileOpen(false);
              }}
            >
              <p className="font-medium">
                {account?.name ?? "Guest"}
              </p>
              <p className="mt-2 text-muted">{location}</p>
              {account ? <div className="mt-3 grid gap-2">
                <Link href="/tickets" onClick={() => setProfileOpen(false)}>My Tickets</Link>
                {account.role === "ADMIN" && <Link href="/admin" onClick={() => setProfileOpen(false)}>Admin Dashboard</Link>}
                <form action={logoutAction} onSubmit={() => setProfileOpen(false)}><button className="underline" type="submit">Sign Out</button></form>
              </div> : <Link href="/login" onClick={() => setProfileOpen(false)} className="underline">Sign In</Link>}
              <button
                type="button"
                className="ml-4 underline"
                onClick={() => setProfileOpen(false)}
              >
                Close
              </button>
            </div>
          )}
        </div>
      </div>
      <span role="status" className="sr-only">
        {account ? "Signed in." : "Guest mode."} Selected
        location: {location}.
      </span>
    </header>
  );
}
