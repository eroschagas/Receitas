import Link from "next/link";
import type { Recipe } from "@/domain/recipe";
import { RecipeCard } from "./RecipeCard";
import styles from "./RecipeCatalog.module.scss";
export const categories = [
  "Almoço e jantar",
  "Café da manhã",
  "Sobremesas",
  "Lanches",
];
export const RecipeCatalog = ({
  recipes,
  query = "",
  category = "",
  home = false,
}: {
  recipes: Recipe[];
  query?: string;
  category?: string;
  home?: boolean;
}) => {
  const filtered = recipes.filter(
    (recipe) =>
      (!category || recipe.data.category === category) && recipe.matches(query),
  );
  return (
    <section className={styles.catalog} id="receitas">
      <div className={styles.catalog__heading}>
        <div>
          <p className="eyebrow">DO NOSSO CADERNO PARA A SUA COZINHA</p>
          <h2>{home ? "O que vamos cozinhar hoje?" : "Todas as receitas"}</h2>
        </div>
        <span>{filtered.length} receitas para experimentar</span>
      </div>
      <form action="/receitas" className={styles.catalog__search} role="search">
        <label htmlFor="recipeSearch">Busque sua próxima receita</label>
        <div>
          <span aria-hidden="true">⌕</span>
          <input
            id="recipeSearch"
            type="search"
            name="q"
            placeholder="Uma receita, um ingrediente, uma vontade…"
            defaultValue={query}
            maxLength={150}
          />
          {category && (
            <input type="hidden" name="categoria" value={category} />
          )}
          <button type="submit">
            Buscar <span aria-hidden="true">↗</span>
          </button>
        </div>
      </form>
      <nav
        className={styles.catalog__categories}
        aria-label="Categorias de receitas"
      >
        {["", ...categories].map((item) => (
          <Link
            key={item}
            href={`/receitas${item || query ? `?${new URLSearchParams({ ...(item ? { categoria: item } : {}), ...(query ? { q: query } : {}) })}` : ""}`}
            className={
              category === item ? styles["catalog__category--active"] : ""
            }
            aria-current={category === item ? "page" : undefined}
          >
            {item || "Todas as receitas"}
            <span aria-hidden="true">
              {!item ? "✳" : item === "Sobremesas" ? "♧" : "◌"}
            </span>
          </Link>
        ))}
      </nav>
      {filtered.length > 0 ? (
        <div className={styles.catalog__grid}>
          {filtered.map((recipe) => (
            <RecipeCard key={recipe.data.slug} recipe={recipe} />
          ))}
        </div>
      ) : (
        <div className={styles.catalog__empty}>
          <h3>Nenhuma receita por aqui ainda.</h3>
          <p>Tente outro ingrediente ou explore todas as receitas.</p>
          <Link className="button" href="/receitas">
            Ver todas as receitas
          </Link>
        </div>
      )}
    </section>
  );
};
