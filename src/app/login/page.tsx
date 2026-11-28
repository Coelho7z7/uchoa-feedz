import { Suspense } from "react";
import { AuthShell } from "@/components/auth-shell";
import { FormError } from "@/components/form-error";
import { LoginForm } from "./login-form";

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <AuthShell title="Entrar" description="Use seu e-mail corporativo e sua senha.">
      <Suspense>
        <InvalidLinkNotice searchParams={searchParams} />
      </Suspense>
      <LoginForm />
      <p className="border-t pt-6 text-center text-sm text-muted-foreground">
        Ainda não tem acesso? Peça um convite ao RH.
      </p>
    </AuthShell>
  );
}

async function InvalidLinkNotice({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  const { error } = await searchParams;

  if (error !== "invalid_link") {
    return null;
  }

  return <FormError message="Este link é inválido ou já expirou. Peça um novo convite ao RH." />;
}
