import type { Recipe } from "@/domain/recipe";
import { RecipeCard } from "./RecipeCard";
import styles from "./RecipeCatalog.module.scss";
import { RecipeSearchForm } from "./RecipeSearchForm";
import { SectionHeading } from "./ui/SectionHeading";
import { FilterChip } from "./ui/FilterChip";
import { ButtonLink } from "./ui/Button";
import { Icon } from "./ui/Icon";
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
      <SectionHeading
        eyebrow="DO NOSSO CADERNO PARA A SUA COZINHA"
        title={home ? "O que vamos cozinhar hoje?" : "Todas as receitas"}
        level={home ? 2 : 1}
        aside={`${filtered.length} receitas para experimentar`}
      />
      <div className={styles.catalog__search}>
        <RecipeSearchForm query={query} category={category} />
      </div>
      <nav
        className={styles.catalog__categories}
        aria-label="Categorias de receitas"
      >
        {["", ...categories].map((item) => (
          <FilterChip
            key={item}
            href={`/receitas${item || query ? `?${new URLSearchParams({ ...(item ? { categoria: item } : {}), ...(query ? { q: query } : {}) })}` : ""}`}
            active={category === item}
          >
            {item || "Todas as receitas"}
            <Icon name={!item ? "grid" : "book"} size={14} />
          </FilterChip>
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
          <ButtonLink href="/receitas">Ver todas as receitas</ButtonLink>
        </div>
      )}
    </section>
  );
};
