"use client";

import { ShieldCheck, UserRound, type LucideIcon } from "lucide-react";
import { useActionState } from "react";
import { signInToDemo } from "@/app/auth/actions";
import { FormError } from "@/components/form-error";
import { Button } from "@/components/ui/button";
import { DEMO_ACCOUNTS, type DemoRole } from "@/lib/demo-site";

function DemoSignInButton({ role, icon: Icon }: { role: DemoRole; icon: LucideIcon }) {
  const [formState, formAction, isPending] = useActionState(signInToDemo.bind(null, role), null);

  return (
    <form action={formAction} className="space-y-2">
      <Button type="submit" size="lg" variant="outline" className="h-11 w-full text-[0.95rem]" disabled={isPending}>
        <Icon />
        {isPending ? "Entrando..." : DEMO_ACCOUNTS[role].label}
      </Button>
      <FormError message={formState?.errorMessage} />
    </form>
  );
}

export function DemoSignIn() {
  return (
    <section aria-labelledby="demo-title" className="space-y-4 rounded-2xl bg-muted/60 p-5 ring-1 ring-border">
      <div className="space-y-1">
        <h2 id="demo-title" className="font-semibold">
          Site de demonstração
        </h2>
        <p className="text-sm text-muted-foreground">
          As pessoas e as publicações são fictícias, e tudo volta ao início a cada hora. Escolha como quer entrar:
        </p>
      </div>
      <DemoSignInButton role="member" icon={UserRound} />
      <DemoSignInButton role="admin" icon={ShieldCheck} />
    </section>
  );
}
