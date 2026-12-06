import { requireUser } from "@/lib/auth-user";
import type { ReactNode } from "react";

export async function AccountGate({ path, children }: { path: string; children: ReactNode }) {
  await requireUser(path);
  return children;
}
