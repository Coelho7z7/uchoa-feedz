"use client";

import { LockKeyhole, Mail } from "lucide-react";
import Link from "next/link";
import { useActionState } from "react";
import { signIn } from "@/app/auth/actions";
import { FormError } from "@/components/form-error";
import { IconInput, PasswordInput } from "@/components/icon-input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { submitKeepingFields } from "@/lib/form-submit";

export function LoginForm() {
  const [formState, formAction, isPending] = useActionState(signIn, null);

  return (
    <form onSubmit={submitKeepingFields(formAction)} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="email">E-mail</Label>
        <IconInput icon={Mail} id="email" name="email" type="email" autoComplete="email" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Senha</Label>
        <PasswordInput icon={LockKeyhole} id="password" name="password" autoComplete="current-password" required />
      </div>
      <FormError message={formState?.errorMessage} />
      <Button type="submit" size="lg" className="h-11 w-full text-[0.95rem]" disabled={isPending}>
        {isPending ? "Entrando..." : "Entrar"}
      </Button>
      <p className="text-center text-sm">
        <Link
          href="/forgot-password"
          className="text-primary underline-offset-4 outline-none hover:underline focus-visible:underline"
        >
          Esqueci minha senha
        </Link>
      </p>
    </form>
  );
}
