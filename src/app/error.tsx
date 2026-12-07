"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AuthShell } from "@/components/auth-shell";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error("Unhandled error while rendering the page", error);
  }, [error]);

  // The digest matches the error in the server logs without exposing its details to the browser.
  const errorDigest = error instanceof Error && "digest" in error ? String(error.digest) : null;

  return (
    <AuthShell
      title="Algo deu errado"
      description="Não foi possível carregar esta página. Tente de novo em alguns instantes."
    >
      <div className="space-y-3">
        <Button type="button" size="lg" className="h-11 w-full text-[0.95rem]" onClick={retry}>
          Tentar de novo
        </Button>
        <Link href="/" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 w-full text-[0.95rem]")}>
          Voltar ao mural
        </Link>
      </div>
      {errorDigest && (
        <p className="border-t pt-6 text-center text-xs text-muted-foreground">
          Se o problema continuar, informe este código à TI: <span className="font-mono">{errorDigest}</span>
        </p>
      )}
    </AuthShell>
  );
}
