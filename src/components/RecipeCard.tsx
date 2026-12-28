import Link from "next/link";
import type { Recipe } from "@/domain/recipe";
import styles from "./RecipeCard.module.scss";
import { RecipePhoto } from "./RecipePhoto";
import { Badge } from "./ui/Badge";
export const RecipeCard = ({ recipe }: { recipe: Recipe }) => (
  <article className={styles.card}>
    <Link href={recipe.href} className={styles.card__image}>
      <RecipePhoto
        photo={recipe.photos.select("standard")}
        alt={recipe.data.imageAlt}
        width={620}
        height={460}
      />
      <Badge className={styles.card__badge}>{recipe.data.category}</Badge>
    </Link>
    <div className={styles.card__body}>
      <div className={styles.card__meta}>
        <span>◷ {recipe.totalMinutes} min</span>
        <span>◴ {recipe.data.difficulty}</span>
      </div>
      <h3>
        <Link href={recipe.href}>{recipe.data.title}</Link>
      </h3>
      <p>{recipe.data.description}</p>
      <Link href={recipe.href} className={styles.card__link}>
        Ver receita <span aria-hidden="true">↗</span>
      </Link>
    </div>
  </article>
);
