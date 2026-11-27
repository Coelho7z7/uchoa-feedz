import { CircleAlert, CircleCheck } from "lucide-react";
import type { Metadata } from "next";
import { Archivo, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner";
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

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${archivo.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <Toaster
          position="bottom-right"
          icons={{
            success: <CircleCheck className="size-4 text-primary" />,
            error: <CircleAlert className="size-4 text-destructive" />,
          }}
          style={{ fontFamily: "var(--font-sans)" }}
          toastOptions={{ style: { borderRadius: "0.875rem" } }}
        />
      </body>
    </html>
  );
}
