import { AuthShell } from "@/components/auth-shell";
import { ResetPasswordForm } from "./reset-password-form";

export default function ResetPasswordPage() {
  return (
    <AuthShell title="Nova senha" description="Crie a senha que você vai usar para entrar daqui em diante.">
      <ResetPasswordForm />
    </AuthShell>
  );
}
