import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth-shell";
import { hasCompletedWelcome } from "@/lib/auth";
import { WelcomeForm } from "./welcome-form";

export default async function WelcomePage() {
  if (await hasCompletedWelcome()) {
    redirect("/");
  }

  return (
    <AuthShell title="Boas-vindas!" description="Antes de começar, diga como quer ser chamado e crie sua senha.">
      <WelcomeForm />
    </AuthShell>
  );
}
