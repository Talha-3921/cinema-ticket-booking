"use client";

import { Button } from "@/components/ui/Button";

export default function RouteError({ reset }: { reset: () => void }) {
  return <main className="account-status"><h1>THIS SCENE WAS INTERRUPTED.</h1><p>Something went wrong. Please try again.</p><Button onClick={reset}>Try Again</Button></main>;
}
