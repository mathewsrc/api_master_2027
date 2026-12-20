import type { Metadata } from "next";
import { Bricolage_Grotesque, IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import Shell from "@/components/Shell";
import { buildNav, buildSearch } from "@/content/nav";
import "./globals.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--f-display" });
const body = IBM_Plex_Sans({ subsets: ["latin"], variable: "--f-body", weight: ["400", "500", "600"] });
const mono = IBM_Plex_Mono({ subsets: ["latin"], variable: "--f-mono", weight: ["400", "500"] });

export const metadata: Metadata = {
  title: { default: "API Master", template: "%s · API Master" },
  description: "Curso interativo em português sobre APIs, segurança, confiabilidade e governança, com diagramas animados e exercícios.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${display.variable} ${body.variable} ${mono.variable}`} suppressHydrationWarning>
      <body>
        <Shell nav={buildNav()} search={buildSearch()}>
          {children}
        </Shell>
      </body>
    </html>
  );
}
