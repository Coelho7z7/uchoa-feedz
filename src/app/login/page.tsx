import Image from "next/image";
import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { FormError } from "@/components/form-error";
import { isDemoSite } from "@/lib/demo-site";
import { cn } from "@/lib/utils";
import { DemoSignIn } from "./demo-sign-in";
import { LoginForm } from "./login-form";
import facadePhoto from "../../../public/login-facade.jpg";

const RISE_IN =
  "animate-in fade-in slide-in-from-bottom-3 fill-mode-both duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:animate-none";

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { error } = await searchParams;

  return (
    <div className="flex flex-1 flex-col bg-background lg:flex-row">
      <section className="relative isolate h-[36svh] min-h-64 overflow-hidden bg-brand-deep text-white lg:h-auto lg:min-h-dvh lg:flex-[1.1]">
        <Image
          src={facadePhoto}
          alt=""
          fill
          priority
          placeholder="blur"
          sizes="(min-width: 1024px) 55vw, 100vw"
          className="-z-20 object-cover grayscale animate-in fade-in zoom-in-110 duration-[2400ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:animate-none"
        />
        {/* The photo is tinted with the brand blue so it reads as Uchôa, whatever building is pictured. */}
        <div aria-hidden className="absolute inset-0 -z-10 bg-brand mix-blend-multiply" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-[#04101f]/90 via-[#04101f]/30 to-[#04101f]/40" />

        <div className="flex h-full flex-col justify-between p-6 sm:p-8 lg:p-12">
          <BrandLogo className={cn("text-lg", RISE_IN, "delay-200")} />
          <div className="hidden max-w-md space-y-4 lg:block">
            <p className={cn("text-4xl leading-[1.08] font-semibold tracking-tight text-balance font-stretch-[112%]", RISE_IN, "delay-500")}>
              A rede interna da Uchôa Construções.
            </p>
            <p className={cn("text-lg text-pretty text-white/70", RISE_IN, "delay-600")}>
              Reconhecimento, comunicados e as datas da equipe, num só lugar.
            </p>
          </div>
        </div>
      </section>

      <main className="relative -mt-6 flex flex-1 flex-col rounded-t-3xl bg-background px-6 pt-10 pb-6 sm:px-10 lg:mt-0 lg:rounded-none lg:px-16 lg:pt-12">
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center">
          <h1 className={cn("text-3xl font-semibold tracking-tight font-stretch-[112%]", RISE_IN, "delay-300")}>
            Acesse sua conta
          </h1>
          <p className={cn("mt-2 text-muted-foreground", RISE_IN, "delay-350")}>
            Entre com seu e-mail corporativo e sua senha.
          </p>
          <div className={cn("mt-8 space-y-5", RISE_IN, "delay-450")}>
            {isDemoSite() && <DemoSignIn />}
            {error === "invalid_link" && (
              <FormError message="Este link é inválido ou já expirou. Peça um novo convite ao RH." />
            )}
            <LoginForm />
          </div>
          <p className={cn("mt-8 border-t pt-6 text-center text-sm text-muted-foreground", RISE_IN, "delay-550")}>
            Ainda não tem acesso? Peça um convite ao RH.
          </p>
        </div>
        <p className="mt-10 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} Uchôa Construções ·{" "}
          <Link href="/privacy" className="underline-offset-4 hover:text-foreground hover:underline">
            Privacidade
          </Link>
        </p>
      </main>
    </div>
  );
}
