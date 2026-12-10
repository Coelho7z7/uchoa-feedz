import { redirect } from "next/navigation";
import { signOut } from "@/app/auth/actions";
import { AuthShell } from "@/components/auth-shell";
import { Button } from "@/components/ui/button";
import { isHrWithoutSecondFactor } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { SecondFactorCodeForm, SecondFactorSetup } from "./second-factor-forms";

export default async function SecondFactorPage() {
  if (!(await isHrWithoutSecondFactor())) {
    redirect("/");
  }

  const supabase = await createClient();
  const { data: factors, error } = await supabase.auth.mfa.listFactors();

  if (error) {
    throw new Error(`Failed to list the second factors: ${error.message}`);
  }

  const hasAuthenticatorApp = factors.totp.length > 0;

  return (
    <AuthShell
      title="Verificação em duas etapas"
      description={
        hasAuthenticatorApp
          ? "Para usar as funções do RH, digite o código de 6 números que aparece no seu app autenticador."
          : "As funções do RH pedem um segundo passo além da senha. Conecte um app autenticador para continuar."
      }
    >
      {hasAuthenticatorApp ? <SecondFactorCodeForm /> : <SecondFactorSetup />}
      <div className="space-y-3 border-t pt-6 text-center text-sm text-muted-foreground">
        <p>Perdeu o acesso ao app? Fale com o TI.</p>
        <form action={signOut}>
          <Button type="submit" variant="ghost">
            Sair
          </Button>
        </form>
      </div>
    </AuthShell>
  );
}
