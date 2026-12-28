import Link from "next/link";
import styles from "./SiteHeader.module.scss";
export const SiteHeader = () => (
  <header className={styles.header}>
    <div className={styles.header__inner}>
      <Link
        href="/"
        className={styles.header__brand}
        aria-label="À Mesa — início"
      >
        <span className={styles.header__mark}>à</span> à mesa
        <span className={styles.header__dot}>.</span>
      </Link>
      <nav aria-label="Navegação principal">
        <Link href="/receitas">Todas as receitas</Link>
        <Link href="/receitas?categoria=Sobremesas">Para adoçar</Link>
      </nav>
      <Link href="/receitas" className={styles.header__explore}>
        Vamos cozinhar <span aria-hidden="true">↗</span>
      </Link>
    </div>
  </header>
);
