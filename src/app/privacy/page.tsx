import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { BrandLogo } from "@/components/brand-logo";

export const metadata: Metadata = {
  title: "Privacidade · Uchôa Feedz",
};

type PrivacySection = {
  title: string;
  items: ReactNode[];
};

const PRIVACY_SECTIONS: PrivacySection[] = [
  {
    title: "O que todos os colegas veem",
    items: [
      "Seu nome, e-mail, cargo, setor, foto e data de admissão.",
      "Suas publicações, comentários, reações e elogios.",
      "Em que opção você votou numa enquete. Os votos não são anônimos.",
      "Seu aniversário, só com o dia e o mês. O ano de nascimento, e com ele a sua idade, não aparece.",
    ],
  },
  {
    title: "O que só você vê",
    items: [
      <>
        <strong>Feedbacks privados:</strong> só quem escreveu e quem recebeu conseguem ler. Nem o RH tem acesso.
      </>,
      <>
        <strong>Suas respostas de humor:</strong> ninguém vê a sua resposta, nem o RH. O RH vê apenas médias de setores com 3
        pessoas ou mais, para que ninguém descubra a resposta de uma pessoa.
      </>,
      "Suas notificações.",
    ],
  },
  {
    title: "O que o RH vê além disso",
    items: [
      "Sua data de nascimento completa, para manter o cadastro.",
      "Se você já entrou no app alguma vez.",
      "Quem confirmou a leitura de cada comunicado.",
      "Totais de uso por semana, como quantidade de publicações e de pessoas ativas, sem dizer quem fez o quê.",
    ],
  },
  {
    title: "O que fica no seu aparelho",
    items: [
      "Um cookie que mantém você conectado.",
      "Sua preferência de tema claro ou escuro, e se o confete do dia já apareceu.",
      "O app não tem anúncios nem ferramentas de rastreamento.",
    ],
  },
  {
    title: "Onde os dados ficam",
    items: [
      "Os dados e as fotos ficam no Supabase, que guarda tudo criptografado, e o app roda no Cloudflare. A conexão é sempre segura (HTTPS).",
      "As regras de quem vê o quê ficam no próprio banco de dados, não só na tela, e têm testes automáticos. Mesmo quem tentar acessar os dados por fora do app esbarra nelas.",
      "Quando algo dá errado, um relatório técnico do erro vai para o Sentry, para a TI conseguir corrigir. Ele leva a mensagem do erro e a página em que aconteceu, mas não o que é enviado nos formulários, como publicações e senhas, nem seus cookies.",
    ],
  },
  {
    title: "Por quanto tempo os dados ficam",
    items: ["Notificações que você já leu são apagadas depois de 90 dias. As que você ainda não leu continuam lá."],
  },
  {
    title: "Seus direitos",
    items: [
      "Pela Lei Geral de Proteção de Dados (LGPD), você pode pedir para ver, corrigir ou apagar os seus dados. Para isso, fale com o RH.",
      "Sua foto você mesmo troca no seu perfil. Nome, cargo, setor e datas, o RH corrige.",
      "Quando alguém sai da empresa, o RH bloqueia o acesso. O que a pessoa publicou continua no mural, a não ser que ela peça ao RH para apagar.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="flex flex-1 flex-col bg-background">
      <header className="border-b">
        <div className="mx-auto w-full max-w-2xl px-6 py-4">
          <Link href="/" className="rounded-lg outline-offset-4">
            <BrandLogo />
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl flex-1 px-6 py-10 sm:py-14">
        <h1 className="text-3xl font-semibold tracking-tight font-stretch-[112%] sm:text-4xl">Privacidade</h1>
        <p className="mt-3 text-lg text-pretty text-muted-foreground">
          Quais dados o Uchôa Feedz guarda, quem consegue ver cada um e por quê.
        </p>

        <div className="mt-10 space-y-10">
          {PRIVACY_SECTIONS.map((section) => (
            <section key={section.title}>
              <h2 className="text-xl font-semibold tracking-tight">{section.title}</h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-pretty marker:text-muted-foreground">
                {section.items.map((item, itemIndex) => (
                  <li key={itemIndex}>{item}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <p className="mt-12 border-t pt-6 text-sm text-muted-foreground">Atualizada em 7 de dezembro de 2026.</p>
      </main>
    </div>
  );
}
