import { Button } from "@/components/ui/Button";
import { PageBackground } from "@/components/layout/PageBackground";

export const metadata = { title: "Access Denied", robots: { index: false } };
export default function AccessDenied() {
  return <PageBackground src="/assets/backgrounds/dune.webp" className="supporting-page">
    <main className="account-status"><h1>403. ACCESS DENIED.</h1><p>This area is available to Newxlist administrators.</p><Button href="/dashboard">Back to Dashboard</Button></main>
  </PageBackground>;
}
