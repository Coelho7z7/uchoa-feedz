"use client";

import { Mail, UserRound } from "lucide-react";
import { useActionState, useRef } from "react";
import { toast } from "sonner";
import { invitePerson, type InviteFormState } from "@/app/admin/actions";
import { FormError } from "@/components/form-error";
import { IconInput } from "@/components/icon-input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { submitKeepingFields } from "@/lib/form-submit";

type InvitePersonFormProps = {
  isConfigured: boolean;
};

export function InvitePersonForm({ isConfigured }: InvitePersonFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [formState, formAction, isInviting] = useActionState(
    async (previousState: InviteFormState, formData: FormData) => {
      const result = await invitePerson(previousState, formData);
      if (result?.status === "success") {
        toast.success(result.message);
        formRef.current?.reset();
      }
      return result;
    },
    null,
  );

  return (
    <section
      aria-labelledby="invite-title"
      className="rounded-2xl bg-background p-4 shadow-xs ring-1 ring-foreground/5 sm:p-5"
    >
      <h2 id="invite-title" className="font-semibold">
        Convidar pessoa
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        A pessoa recebe um e-mail, define a senha e já entra no Uchôa Feedz.
      </p>

      {isConfigured ? (
        <form ref={formRef} onSubmit={submitKeepingFields(formAction)} className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <div className="space-y-2">
              <Label htmlFor="invite-full-name">Nome completo (opcional)</Label>
              <IconInput icon={UserRound} id="invite-full-name" name="fullName" maxLength={120} autoComplete="off" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="invite-email">E-mail</Label>
              <IconInput icon={Mail} id="invite-email" name="email" type="email" required autoComplete="off" />
            </div>
            <Button type="submit" size="lg" className="h-11 px-4" disabled={isInviting}>
              {isInviting ? "Enviando..." : "Enviar convite"}
            </Button>
          </div>
          {formState?.status === "error" && <FormError message={formState.message} />}
        </form>
      ) : (
        <p className="mt-4 rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground">
          Os convites por aqui ainda não foram configurados. Por enquanto, convide em <strong>Authentication → Users</strong>{" "}
          no painel do Supabase.
        </p>
      )}
    </section>
  );
}
