import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { AdSense } from "@/components/AdSense";
import { adSense } from "@/lib/adsense";
import { siteName, siteUrl, isIndexable } from "@/lib/config";
import "@/assets/main.scss";
export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: `${siteName} — Receitas para o dia a dia`,
    template: `%s | ${siteName}`,
  },
  description:
    "Consulte receitas com ingredientes, quantidades, tempos e instruções de preparo. Busque por nome ou ingrediente.",
  robots: {
    index: isIndexable,
    follow: isIndexable,
    "max-image-preview": "large",
  },
  ...(adSense.verificationClientId
    ? { other: { "google-adsense-account": adSense.verificationClientId } }
    : {}),
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" data-scroll-behavior="smooth">
      <body>
        <a className="skip-link" href="#conteudo">
          Pular para o conteúdo
        </a>
        <SiteHeader />
        <main id="conteudo" className="container">
          {children}
        </main>
        <SiteFooter />
        <AdSense />
      </body>
    </html>
  );
}
