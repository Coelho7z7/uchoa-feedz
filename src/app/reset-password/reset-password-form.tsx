"use client";

import { LockKeyhole } from "lucide-react";
import { useActionState } from "react";
import { resetPassword } from "@/app/auth/actions";
import { FormError } from "@/components/form-error";
import { PasswordInput } from "@/components/icon-input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { submitKeepingFields } from "@/lib/form-submit";

export function ResetPasswordForm() {
  const [formState, formAction, isPending] = useActionState(resetPassword, null);

  return (
    <form onSubmit={submitKeepingFields(formAction)} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="password">Nova senha</Label>
        <PasswordInput
          icon={LockKeyhole}
          id="password"
          name="password"
          autoComplete="new-password"
          minLength={8}
          required
        />
        <p className="text-xs text-muted-foreground">Pelo menos 8 caracteres.</p>
      </div>
      <FormError message={formState?.errorMessage} />
      <Button type="submit" size="lg" className="h-11 w-full text-[0.95rem]" disabled={isPending}>
        {isPending ? "Salvando..." : "Salvar e entrar"}
      </Button>
    </form>
  );
}
