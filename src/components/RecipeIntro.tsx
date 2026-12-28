import Link from "next/link";
import type { Recipe } from "@/domain/recipe";
import styles from "./RecipeIntro.module.scss";
import { RecipePhoto } from "./RecipePhoto";
import { RecipeDetails } from "./RecipeDetails";
import { ButtonLink } from "./ui/Button";
import { Icon } from "./ui/Icon";
export const RecipeIntro = ({ recipe }: { recipe: Recipe }) => (
  <header className={styles.intro}>
    <nav aria-label="Caminho de navegação">
      <Link href="/">Início</Link>
      <span>/</span>
      <Link href="/receitas">Receitas</Link>
      <span>/</span>
      <span>{recipe.data.title}</span>
    </nav>
    <div className={styles.intro__grid}>
      <div>
        <p className="eyebrow">
          {recipe.data.category.toUpperCase()} · FICHA DA RECEITA
        </p>
        <h1>{recipe.data.title}</h1>
        <p className={styles.intro__description}>{recipe.data.description}</p>
        <dl>
          <div>
            <dt>Tempo total</dt>
            <dd>{recipe.totalMinutes} min</dd>
          </div>
          <div>
            <dt>Rendimento</dt>
            <dd>{recipe.data.servings} porções</dd>
          </div>
          <div>
            <dt>Dificuldade</dt>
            <dd>{recipe.data.difficulty}</dd>
          </div>
        </dl>
        <p className={styles.intro__time}>
          Preparo: {recipe.data.prepMinutes} min · Cozimento:{" "}
          {recipe.data.cookMinutes} min
          {recipe.data.restMinutes > 0 &&
            ` · Descanso: ${recipe.data.restMinutes} min`}
        </p>
        {recipe.data.yieldText && (
          <p className={styles.intro__time}>Rende {recipe.data.yieldText}.</p>
        )}
        <RecipeDetails recipe={recipe} />
        <ButtonLink href="#modo-de-preparo">
          Ir para o preparo <Icon name="arrowDown" size={17} />
        </ButtonLink>
      </div>
      <RecipePhoto
        photo={recipe.photos.select("standard")}
        alt={recipe.data.imageAlt}
        width={800}
        height={640}
        priority
      />
    </div>
  </header>
);
