import { redirect } from "next/navigation";

/** Preserve links from earlier phases while /tickets is the canonical history route. */
export default function LegacyTicketsPage() {
  redirect("/tickets");
}
