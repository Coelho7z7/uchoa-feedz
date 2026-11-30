import Link from "next/link";
import { AuthShell } from "@/components/auth-shell";
import { ForgotPasswordForm } from "./forgot-password-form";

export default function ForgotPasswordPage() {
  return (
    <AuthShell title="Esqueceu a senha?" description="Informe seu e-mail corporativo e enviamos um link para criar uma nova.">
      <ForgotPasswordForm />
      <p className="border-t pt-6 text-center text-sm text-muted-foreground">
        Lembrou?{" "}
        <Link href="/login" className="text-primary underline-offset-4 outline-none hover:underline focus-visible:underline">
          Voltar para o login
        </Link>
      </p>
    </AuthShell>
  );
}
