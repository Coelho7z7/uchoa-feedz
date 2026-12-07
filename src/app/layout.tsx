import type { Metadata } from "next";
import { Archivo, Geist_Mono } from "next/font/google";
import { headers } from "next/headers";
import { AppToaster } from "@/components/app-toaster";
import { THEME_SCRIPT } from "@/lib/theme";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-sans",
  subsets: ["latin"],
  axes: ["wdth"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Uchôa Feedz",
  description: "A rede de interação da Uchôa Construções.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  return (
    <html
      lang="pt-BR"
      className={`${archivo.variable} ${geistMono.variable} h-full antialiased`}
      // The theme script adds the "dark" class before React hydrates.
      suppressHydrationWarning
    >
      <head>
        <script nonce={nonce} dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">
        {children}
        <AppToaster />
      </body>
    </html>
  );
}
