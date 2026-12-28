import Link from "next/link";
import styles from "./SiteFooter.module.scss";
import { BrandLogo } from "./BrandLogo";
import { Icon } from "./ui/Icon";
export const SiteFooter = () => (
  <footer className={styles.footer}>
    <div>
      <BrandLogo />
      <p>Receitas e técnicas de preparo.</p>
    </div>
    <p>Ingredientes, quantidades e instruções.</p>
    <Link href="/receitas">
      Ver todas as receitas <Icon name="arrowUpRight" size={16} />
    </Link>
  </footer>
);
