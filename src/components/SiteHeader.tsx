import Link from "next/link";
import { BrandLogo } from "./BrandLogo";
import { RecipeAutocomplete } from "./RecipeAutocomplete";
import { Icon } from "./ui/Icon";
import styles from "./SiteHeader.module.scss";
export const SiteHeader = () => (
  <header className={styles.header}>
    <div className={styles.header__inner}>
      <BrandLogo compact />
      <div className={styles.header__search}>
        <RecipeAutocomplete />
      </div>
      <nav className={styles.header__nav} aria-label="Navegação principal">
        <Link href="/receitas">
          Todas as receitas{" "}
          <span>
            <Icon name="arrowUpRight" size={18} />
          </span>
        </Link>
      </nav>
    </div>
  </header>
);
