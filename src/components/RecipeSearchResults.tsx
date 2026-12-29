import Link from "next/link";
import type { RecipeSuggestion } from "@/domain/recipe-search";
import { Icon } from "./ui/Icon";
import styles from "./RecipeSearchResults.module.scss";

export type SearchStatus = "idle" | "loading" | "success" | "error";

interface RecipeSearchResultsProps {
  id: string;
  query: string;
  suggestions: RecipeSuggestion[];
  total: number;
  status: SearchStatus;
  activeIndex: number;
  onActiveChange: (index: number) => void;
  onSelect: () => void;
}

export const RecipeSearchResults = ({
  id,
  query,
  suggestions,
  total,
  status,
  activeIndex,
  onActiveChange,
  onSelect,
}: RecipeSearchResultsProps) => (
  <div className={styles.results}>
    <div className={styles.results__heading}>
      <span>RECEITAS</span>
      <span>
        {status === "success"
          ? `${total} ${total === 1 ? "receita" : "receitas"}`
          : ""}
      </span>
    </div>
    <ul
      id={`${id}-suggestions`}
      role="listbox"
      aria-label="Sugestões de receitas"
      aria-busy={status === "loading"}
      className={styles.results__list}
    >
      {suggestions.map((recipe, index) => (
        <li
          id={`${id}-option-${index}`}
          key={recipe.slug}
          role="option"
          aria-selected={activeIndex === index}
          className={[
            styles.results__option,
            activeIndex === index ? styles["results__option--active"] : "",
          ]
            .filter(Boolean)
            .join(" ")}
          onMouseEnter={() => onActiveChange(index)}
          onMouseLeave={() => onActiveChange(-1)}
        >
          <Link
            href={recipe.href}
            tabIndex={-1}
            onMouseDown={(event) => event.preventDefault()}
            onClick={onSelect}
          >
            <img src={recipe.imageUrl} alt="" width={48} height={48} />
            <span className={styles.results__copy}>
              <strong>{recipe.title}</strong>
              <span>
                {recipe.category} · {recipe.totalMinutes} min
              </span>
            </span>
            <Icon name="arrowUpRight" size={17} />
          </Link>
        </li>
      ))}
    </ul>
    {(status === "loading" || status === "idle") && (
      <p className={styles.results__message}>Buscando receitas…</p>
    )}
    {status === "success" && !suggestions.length && (
      <p className={styles.results__message}>
        Nenhuma receita encontrada. Experimente outro nome ou ingrediente.
      </p>
    )}
    {status === "error" && (
      <p className={styles.results__message}>
        As sugestões estão indisponíveis. Pressione Enter para tentar a busca
        completa.
      </p>
    )}
    <Link
      href={`/receitas?${new URLSearchParams({ q: query })}`}
      className={styles.results__all}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onSelect}
    >
      Buscar por “{query}”<Icon name="arrowRight" size={16} />
    </Link>
    <p className={styles.results__hint}>
      <span>
        <Icon name="arrowUp" size={12} />
        <Icon name="arrowDown" size={12} />
        <span className="sr-only">Setas para </span>navegar
      </span>
      <span>
        <Icon name="enter" size={12} />
        <span className="sr-only">Enter para </span>buscar
      </span>
      <span>Esc para fechar</span>
    </p>
  </div>
);
