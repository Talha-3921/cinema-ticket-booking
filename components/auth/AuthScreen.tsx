import { redirect } from "next/navigation";
import { PageBackground } from "@/components/layout/PageBackground";
import { Container } from "@/components/layout/Container";
import { getCurrentUser } from "@/lib/auth-user";
import { safeCallback } from "@/lib/auth-input";
import { AuthForm } from "./AuthForm";

interface AuthScreenProps {
  mode: "login" | "register";
  searchParams: Promise<{ callbackUrl?: string | string[]; registered?: string | string[] }>;
}

export async function AuthScreen({ mode, searchParams }: AuthScreenProps) {
  if (await getCurrentUser()) redirect("/dashboard");
  const { callbackUrl, registered } = await searchParams;
  const register = mode === "register";
  return <main className="account-page">
    <Container>
      <div className="account-split">
        <PageBackground src={register ? "/assets/backgrounds/spider-man.webp" : "/assets/backgrounds/dune.webp"} className="account-art" sizes="(max-width: 767px) 100vw, (max-width: 1200px) 50vw, 580px" preload overlay="linear-gradient(180deg, transparent 25%, rgb(0 0 0 / .84) 100%)" position={register ? "65% center" : "center"} />
        <section className="account-panel">
          <p className="account-kicker">NEWXLIST</p>
          <h1>{register ? "JOIN THE EXPERIENCE." : "WELCOME BACK."}</h1>
          <p className="account-intro">{register ? "Create your account to get started." : "Sign in to your Newxlist account."}</p>
          <AuthForm mode={mode} callbackUrl={safeCallback(callbackUrl)} registered={registered === "1"} />
        </section>
      </div>
    </Container>
  </main>;
}
