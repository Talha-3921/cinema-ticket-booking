"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/app/auth-actions";

const navigation = [
  ["Overview", "/admin"], ["Movies", "/admin/movies"], ["Cinemas", "/admin/cinemas"], ["Showtimes", "/admin/showtimes"], ["Bookings", "/admin/bookings"],
];
export function AdminSidebar({ name }: { name: string }) {
  const path = usePathname();
  return <aside className="admin-sidebar">
    <Link href="/admin" className="admin-brand"><Image src="/assets/branding/newxlist-logo.png" alt="" width={36} height={36} /><div>NEWXLIST <span>CONTROL ROOM</span></div></Link>
    <nav aria-label="Administration">
      {navigation.map(([label, href]) => {
        const active = href === "/admin" ? path === href : path === href || path.startsWith(href + "/");
        return <Link key={href} href={href} aria-current={active ? "page" : undefined}>{label}</Link>;
      })}
    </nav>
    <div className="admin-identity"><strong>{name}</strong><span>Administrator</span></div>
    <div className="admin-actions">
      <Link className="admin-button" href="/">Public website</Link>
      <form action={logoutAction}><button className="admin-button" type="submit">Sign out</button></form>
    </div>
  </aside>;
}
