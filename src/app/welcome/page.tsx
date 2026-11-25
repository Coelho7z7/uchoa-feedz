import { AuthShell } from "@/components/auth-shell";
import { WelcomeForm } from "./welcome-form";

export default function WelcomePage() {
  return (
    <AuthShell title="Boas-vindas!" description="Antes de começar, diga como quer ser chamado e crie sua senha.">
      <WelcomeForm />
    </AuthShell>
  );
}
