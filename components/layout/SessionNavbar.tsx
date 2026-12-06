import { getCurrentUser } from "@/lib/auth-user";
import { Navbar } from "./Navbar";

export async function SessionNavbar() {
  const user = await getCurrentUser();
  return <Navbar account={user ? { name: user.name, role: user.role } : null} />;
}
