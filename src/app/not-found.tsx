import Link from "next/link";
import { AuthShell } from "@/components/auth-shell";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <AuthShell
      title="Página não encontrada"
      description="O endereço pode estar errado, ou a publicação ou o perfil não existem mais."
    >
      <Link href="/" className={cn(buttonVariants({ size: "lg" }), "h-11 w-full text-[0.95rem]")}>
        Voltar ao mural
      </Link>
    </AuthShell>
  );
}
