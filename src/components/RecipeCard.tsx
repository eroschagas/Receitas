import Link from "next/link";
import type { Recipe } from "@/domain/recipe";
import styles from "./RecipeCard.module.scss";
import { RecipeImageLink } from "./RecipeImageLink";
import { Badge } from "./ui/Badge";
import { Icon } from "./ui/Icon";
export const RecipeCard = ({ recipe }: { recipe: Recipe }) => (
  <article className={styles.card}>
    <RecipeImageLink
      href={recipe.href}
      className={styles.card__image}
      photo={recipe.photos.select("standard")}
      alt={recipe.data.imageAlt}
      width={620}
      height={460}
    >
      <Badge className={styles.card__badge}>{recipe.data.category}</Badge>
    </RecipeImageLink>
    <div className={styles.card__body}>
      <div className={styles.card__meta}>
        <span>
          <Icon name="clock" size={14} />
          {recipe.totalMinutes} min
        </span>
        <span>
          <Icon name="difficulty" size={14} />
          {recipe.data.difficulty}
        </span>
      </div>
      <h3>
        <Link href={recipe.href}>{recipe.data.title}</Link>
      </h3>
      <p>{recipe.data.description}</p>
      <Link href={recipe.href} className={styles.card__link}>
        Ver receita{" "}
        <span>
          <Icon name="arrowUpRight" size={18} />
        </span>
      </Link>
    </div>
  </article>
);
