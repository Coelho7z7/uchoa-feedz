import type { ReactNode } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { BrandStripeMark, BrandStripes } from "@/components/brand-stripes";

type AuthShellProps = {
  title: string;
  description: string;
  children: ReactNode;
};

const ENTRANCE_ANIMATION =
  "animate-in fade-in fill-mode-both duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:animate-none";

export function AuthShell({ title, description, children }: AuthShellProps) {
  return (
    <div className="relative isolate flex flex-1 flex-col overflow-hidden bg-linear-to-b from-black to-[#01081a]">
      <BrandStripes className="absolute inset-0 -z-10 size-full mask-b-from-35% mask-b-to-85% lg:mask-l-from-40% lg:mask-l-to-70%" />

      <header className={`mx-auto w-full max-w-7xl px-6 pt-6 text-white lg:px-12 lg:pt-10 ${ENTRANCE_ANIMATION} delay-300`}>
        <BrandLogo className="text-lg" />
      </header>

      <div className="mx-auto grid w-full max-w-7xl flex-1 content-start items-center gap-16 p-6 lg:grid-cols-[1fr_440px] lg:content-stretch lg:p-12">
        <div className={`hidden max-w-xl space-y-5 text-white lg:block ${ENTRANCE_ANIMATION} slide-in-from-bottom-4 delay-400`}>
          <h2 className="text-5xl leading-[1.05] font-semibold tracking-tight text-balance font-stretch-[115%]">
            Conecte, reconheça e celebre quem constrói a Uchôa.
          </h2>
          <p className="max-w-md text-lg text-white/60">
            O mural da empresa, os elogios do dia a dia e as datas que importam, tudo em um só lugar.
          </p>
        </div>

        <main
          className={`w-full space-y-8 rounded-2xl bg-[#eef2f7] p-7 shadow-2xl shadow-black/60 ring-1 ring-white/10 sm:p-10 ${ENTRANCE_ANIMATION} slide-in-from-bottom-8 zoom-in-98 delay-550`}
        >
          <div className="space-y-3">
            <BrandStripeMark className="mb-6" />
            <h1 className="text-4xl font-semibold tracking-tight font-stretch-[115%]">{title}</h1>
            <p className="text-muted-foreground">{description}</p>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
