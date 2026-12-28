import type { Recipe } from "@/domain/recipe";
import styles from "./HomeHero.module.scss";
import { RecipeImageLink } from "./RecipeImageLink";
import { Badge } from "./ui/Badge";
import { Icon } from "./ui/Icon";
export const HomeHero = ({ recipe }: { recipe: Recipe }) => (
  <section className={styles.hero}>
    <div className={styles.hero__copy}>
      <p className="eyebrow">CADERNO DE RECEITAS</p>
      <h1>
        Receitas com
        <br />
        <em>preparo detalhado.</em>
      </h1>
      <p className={styles.hero__description}>
        Ingredientes, quantidades, tempos e instruções de preparo em um só
        lugar.
      </p>
    </div>
    <RecipeImageLink
      href={recipe.href}
      className={styles.hero__visual}
      photo={recipe.photos.select("square")}
      alt={recipe.data.imageAlt}
      width={900}
      height={900}
      priority
    >
      <Badge className={styles.hero__label}>{recipe.data.category}</Badge>
      <div className={styles.hero__caption}>
        <span className={styles.hero__eyebrow}>ÚLTIMA RECEITA ADICIONADA</span>
        <h2>{recipe.data.title}</h2>
        <div className={styles.hero__meta}>
          <span>
            <Icon name="clock" size={16} />
            {recipe.totalMinutes} min
          </span>
          <span>{recipe.data.difficulty}</span>
          <span>{recipe.data.servings} porções</span>
        </div>
      </div>
    </RecipeImageLink>
  </section>
);
