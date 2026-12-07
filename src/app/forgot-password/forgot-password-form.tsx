"use client";

import { Mail, MailCheck } from "lucide-react";
import { useActionState } from "react";
import { requestPasswordReset } from "@/app/auth/actions";
import { FormError } from "@/components/form-error";
import { IconInput } from "@/components/icon-input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { submitKeepingFields } from "@/lib/form-submit";

export function ForgotPasswordForm() {
  const [formState, formAction, isPending] = useActionState(requestPasswordReset, null);

  if (formState?.status === "sent") {
    return (
      <div
        role="status"
        className="flex gap-3 rounded-xl bg-primary/8 p-4 text-sm animate-in fade-in-0 duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-safe:slide-in-from-bottom-2"
      >
        <MailCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" />
        <p>
          Se esse e-mail tiver acesso ao Uchôa Feedz, você vai receber um link em instantes. Confira também a caixa de
          spam.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submitKeepingFields(formAction)} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="email">E-mail</Label>
        <IconInput icon={Mail} id="email" name="email" type="email" autoComplete="email" required />
      </div>
      <FormError message={formState?.status === "error" ? formState.errorMessage : undefined} />
      <Button type="submit" size="lg" className="h-11 w-full text-[0.95rem]" disabled={isPending}>
        {isPending ? "Enviando..." : "Enviar link"}
      </Button>
    </form>
  );
}
