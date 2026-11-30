"use client";

import { LockKeyhole, UserRound } from "lucide-react";
import { useActionState } from "react";
import { completeWelcome } from "@/app/auth/actions";
import { FormError } from "@/components/form-error";
import { IconInput, PasswordInput } from "@/components/icon-input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { submitKeepingFields } from "@/lib/form-submit";

export function WelcomeForm() {
  const [formState, formAction, isPending] = useActionState(completeWelcome, null);

  return (
    <form onSubmit={submitKeepingFields(formAction)} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="fullName">Nome completo</Label>
        <IconInput icon={UserRound} id="fullName" name="fullName" autoComplete="name" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Crie uma senha</Label>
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
        {isPending ? "Salvando..." : "Começar a usar"}
      </Button>
    </form>
  );
}
