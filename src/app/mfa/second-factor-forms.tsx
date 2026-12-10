"use client";

import { KeyRound } from "lucide-react";
import Image from "next/image";
import { useActionState } from "react";
import { FormError } from "@/components/form-error";
import { IconInput } from "@/components/icon-input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { startSecondFactorSetup, verifySecondFactorCode } from "./actions";

export function SecondFactorCodeForm() {
  const [formState, formAction, isPending] = useActionState(verifySecondFactorCode, null);

  return (
    <form action={formAction} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="code">Código do app</Label>
        <IconInput
          icon={KeyRound}
          id="code"
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]{6}"
          maxLength={6}
          required
        />
      </div>
      <FormError message={formState?.errorMessage} />
      <Button type="submit" size="lg" className="h-11 w-full text-[0.95rem]" disabled={isPending}>
        {isPending ? "Confirmando..." : "Confirmar"}
      </Button>
    </form>
  );
}

export function SecondFactorSetup() {
  const [setupState, startSetup, isStarting] = useActionState(startSecondFactorSetup, null);

  if (setupState?.status !== "ready") {
    return (
      <form action={startSetup} className="space-y-5">
        <ol className="list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
          <li>Instale um app autenticador no celular, como o Google Authenticator ou o Microsoft Authenticator.</li>
          <li>Leia o QR code com o app.</li>
          <li>Digite aqui o código de 6 números que o app mostrar.</li>
        </ol>
        <FormError message={setupState?.status === "error" ? setupState.errorMessage : undefined} />
        <Button type="submit" size="lg" className="h-11 w-full text-[0.95rem]" disabled={isStarting}>
          {isStarting ? "Gerando..." : "Mostrar QR code"}
        </Button>
      </form>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center gap-3">
        <Image
          src={setupState.qrCode}
          alt="QR code para conectar o app autenticador"
          width={192}
          height={192}
          className="rounded-lg bg-white p-2"
        />
        <p className="text-center text-xs text-muted-foreground">
          Não consegue ler? Digite esta chave no app:
          <code className="mt-1 block font-mono text-sm break-all text-foreground select-all">{setupState.secret}</code>
        </p>
      </div>
      <SecondFactorCodeForm />
    </div>
  );
}
