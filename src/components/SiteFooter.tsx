import Link from "next/link";
import styles from "./SiteFooter.module.scss";
export const SiteFooter = () => (
  <footer className={styles.footer}>
    <div>
      <Link href="/" className={styles.footer__brand}>
        à mesa.
      </Link>
      <p>Comida de verdade. Bons momentos.</p>
    </div>
    <p>Um caderno de receitas para o seu dia a dia.</p>
    <Link href="/receitas">Encontre sua próxima receita ↗</Link>
  </footer>
);
