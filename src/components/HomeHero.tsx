import Link from "next/link";
import type { Recipe } from "@/domain/recipe";
import styles from "./HomeHero.module.scss";
import { RecipePhoto } from "./RecipePhoto";
import { ButtonLink } from "./ui/Button";
import { Icon } from "./ui/Icon";
export const HomeHero = ({ recipe }: { recipe: Recipe }) => (
  <section className={styles.hero}>
    <div className={styles.hero__copy}>
      <p className="eyebrow">
        <span>✳</span> UM POUCO DE CARINHO EM CADA PRATO
      </p>
      <h1>
        O melhor da vida
        <br />
        começa <em>à mesa.</em>
      </h1>
      <p className={styles.hero__description}>
        Receitas descomplicadas, ingredientes de verdade e aquele gostinho de
        comida feita em casa.
      </p>
      <ButtonLink href="/receitas">
        Encontre sua próxima receita <Icon name="arrowUpRight" size={18} />
      </ButtonLink>
      <div className={styles.hero__note}>
        <span aria-hidden="true">◌</span> Para quem gosta de cozinhar. E de
        comer bem.
      </div>
    </div>
    <Link href={recipe.href} className={styles.hero__visual}>
      <RecipePhoto
        photo={recipe.photos.select("square")}
        alt={recipe.data.imageAlt}
        width={900}
        height={900}
        priority
      />
      <span className={styles.hero__label}>
        SIMPLES ASSIM. DELICIOSO ASSIM.
      </span>
      <div className={styles.hero__caption}>
        <div>
          <span>A RECEITA DA VEZ</span>
          <h2>{recipe.data.title}</h2>
          <p>
            {recipe.totalMinutes} min · {recipe.data.difficulty}
          </p>
        </div>
        <span className={styles.hero__arrow} aria-hidden="true">
          ↗
        </span>
      </div>
    </Link>
  </section>
);
