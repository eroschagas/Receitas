import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { siteName, siteUrl, isIndexable } from "@/lib/config";
import "@/assets/main.scss";
export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: `${siteName} — Receitas para o dia a dia`,
    template: `%s | ${siteName}`,
  },
  description:
    "Receitas descomplicadas, ingredientes de verdade e o gostinho de comida feita em casa. Encontre seu próximo prato favorito.",
  robots: {
    index: isIndexable,
    follow: isIndexable,
    "max-image-preview": "large",
  },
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
      </body>
    </html>
  );
}
