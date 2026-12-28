import Link from "next/link";
import styles from "./SiteFooter.module.scss";
import { BrandLogo } from "./BrandLogo";
export const SiteFooter = () => (
  <footer className={styles.footer}>
    <div>
      <BrandLogo />
      <p>Comida de verdade. Bons momentos.</p>
    </div>
    <p>Um caderno de receitas para o seu dia a dia.</p>
    <Link href="/receitas">Encontre sua próxima receita ↗</Link>
  </footer>
);
