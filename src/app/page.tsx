import { Suspense } from "react";
import { signOut } from "@/app/auth/actions";
import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";
import { getCurrentProfile } from "@/lib/auth";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b">
        <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-4">
          <BrandLogo />
          <form action={signOut}>
            <Button type="submit" variant="ghost">
              Sair
            </Button>
          </form>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">
        <Suspense fallback={<div className="h-9 w-64 animate-pulse rounded-lg bg-muted" />}>
          <Greeting />
        </Suspense>
      </main>
    </div>
  );
}

async function Greeting() {
  const profile = await getCurrentProfile();
  const firstName = profile.full_name.split(" ")[0];

  return (
    <div className="space-y-1">
      <h1 className="text-3xl font-semibold tracking-tight">Olá, {firstName}!</h1>
      <p className="text-muted-foreground">O mural da Uchôa chega em breve por aqui.</p>
    </div>
  );
}
