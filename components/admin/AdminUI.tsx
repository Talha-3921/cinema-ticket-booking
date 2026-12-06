import Link from "next/link";
import type { ReactNode } from "react";

export function AdminHeader({ title, description, children }: { title: string; description: string; children?: ReactNode }) {
  return <header className="admin-header"><div><p className="admin-kicker">NEWXLIST CONTROL ROOM</p>
    <h1>{title}</h1><p>{description}</p></div>{children}</header>;
}
export function StatCard({ title, value }: { title: string; value: number }) {
  return <article className="admin-stat"><p>{title}</p><strong>{value.toLocaleString("en-PK")}</strong></article>;
}
export function StatusBadge({ value }: { value: string }) {
  return <span className="admin-badge" data-status={value}>{value.toLowerCase().replaceAll("-", " ").replace(/^./, first => first.toUpperCase())}</span>;
}
export function EmptyState({ children }: { children: ReactNode }) {
  return <div className="admin-empty">{children}</div>;
}
export function DataTable({ title, columns, children }: { title: string; columns: string[]; children: ReactNode }) {
  return <div className="admin-table"><table><caption className="sr-only">{title}</caption>
    <thead><tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
    <tbody>{children}</tbody>
  </table></div>;
}
export function Notice({ value }: { value: unknown }) {
  return typeof value === "string" && /^(Movie|Cinema|Showtime) (created|updated|deleted)\.$/.test(value)
    ? <p className="admin-feedback" role="status">{value}</p> : null;
}
export function Pages({ path, page, pages, filters }: { path: string; page: number; pages: number; filters?: Record<string, string> }) {
  if (page <= 1 && pages <= 1) return null;
  const href = (next: number) => path + "?" + new URLSearchParams({ ...filters, page: String(next) });
  return <nav aria-label="Result pages" className="catalog-pages">
    {page > 1 && <Link className="admin-button" href={href(page - 1)}>Previous</Link>}
    <span>Page {page} of {Math.max(pages, 1)}</span>
    {page < pages && <Link className="admin-button" href={href(page + 1)}>Next</Link>}
  </nav>;
}
export function BookingTable({ rows }: { rows: { publicId: string; status: string; totalPkr: number; createdAt: Date; showtime: { movie: { title: string } } }[] }) {
  if (!rows.length) return <EmptyState>No bookings recorded yet. Persistent booking arrives in Phase 3.</EmptyState>;
  const format = new Intl.DateTimeFormat("en-PK", { timeZone: "Asia/Karachi", dateStyle: "medium", timeStyle: "short" });
  return <DataTable title="Bookings" columns={["Reference", "Film", "Status", "Simulated value", "Created (Karachi)"]}>
    {rows.map(row => <tr key={row.publicId}><td data-label="Reference">{row.publicId}</td><td data-label="Film">{row.showtime.movie.title}</td>
      <td data-label="Status"><StatusBadge value={row.status} /></td><td data-label="Simulated value">PKR {row.totalPkr.toLocaleString("en-PK")}</td>
      <td data-label="Created (Karachi)">{format.format(row.createdAt)}</td></tr>)}
  </DataTable>;
}
