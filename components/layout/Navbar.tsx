"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { navigation, mockLocations } from "@/data/navigation";

export interface NavbarProps {
  className?: string;
}

export function Navbar({ className = "" }: NavbarProps) {
  const pathname = usePathname();
  const [light, setLight] = useState(false);
  const [location, setLocation] = useState<string>("Islamabad");
  const [signedIn, setSignedIn] = useState(false);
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
        <Button
          variant="secondary"
          onClick={() => {
            setSignedIn(!signedIn);
            setProfileOpen(false);
          }}
          className="nav-sign-in"
          aria-label={
            signedIn ? "Sign out of demo account" : "Sign in to demo account"
          }
        >
          {signedIn ? "Sign Out" : "Sign In"}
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
            label="Open demo profile"
            aria-expanded={profileOpen}
            aria-controls="demo-profile"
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
              id="demo-profile"
              className="profile-panel"
              onKeyDown={(event) => {
                if (event.key === "Escape") setProfileOpen(false);
              }}
            >
              <p className="font-medium">
                {signedIn ? "Demo student" : "Guest profile"}
              </p>
              <p className="mt-2 text-muted">{location} · Mock account only</p>
              <button
                type="button"
                className="mt-3 underline"
                onClick={() => {
                  setSignedIn(!signedIn);
                  setProfileOpen(false);
                }}
              >
                {signedIn ? "Sign out" : "Try demo sign in"}
              </button>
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
        {signedIn ? "Demo account signed in." : "Guest mode."} Selected
        location: {location}.
      </span>
    </header>
  );
}
