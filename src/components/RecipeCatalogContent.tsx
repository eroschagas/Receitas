"use client";

import { useState, type ReactNode } from "react";
import type { RecipeCategory } from "@/domain/recipe-categories";
import { RecipeCatalogSelection } from "@/domain/RecipeCatalogSelection";
import { RecipePagination } from "./RecipePagination";
import { RecipeCategoryFilter } from "./RecipeCategoryFilter";
import { SectionHeading } from "./ui/SectionHeading";
import { Button, ButtonLink } from "./ui/Button";
import { Icon } from "./ui/Icon";
import { JsonLd } from "./JsonLd";
import styles from "./RecipeCatalog.module.scss";

interface CatalogItem {
  slug: string;
  category: RecipeCategory;
  url?: string;
  card: ReactNode;
}

export const RecipeCatalogContent = ({
  items,
  query,
  initialCategory,
  home,
  structuredData,
  initialPage,
}: {
  items: CatalogItem[];
  query: string;
  initialCategory: string;
  home: boolean;
  structuredData: boolean;
  initialPage: number;
}) => {
  const [category, setCategory] = useState(initialCategory);
  const [page, setPage] = useState(initialPage);
  const selection = new RecipeCatalogSelection(
    items,
    category,
    home ? 4 : 9,
    page,
  );
  const moreHref = `/receitas${category ? `?${new URLSearchParams({ categoria: category })}` : ""}`;
  const changeCategory = (value: string) => {
    setCategory(value);
    setPage(1);
  };

  return (
    <section
      className={[styles.catalog, home ? styles["catalog--home"] : ""]
        .filter(Boolean)
        .join(" ")}
      id="receitas"
    >
      <SectionHeading
        eyebrow="CATÁLOGO"
        title={home ? "Receitas cadastradas" : "Todas as receitas"}
        level={home ? 2 : 1}
        aside={
          home ? (
            <ButtonLink href={moreHref} size="medium" variant="primary">
              mais receitas
              <Icon name="arrowRight" size={18} weight="bold" />
            </ButtonLink>
          ) : (
            <div className={styles.catalog__summary}>
              <span role="status">
                {selection.filtered.length}{" "}
                {selection.filtered.length === 1 ? "receita" : "receitas"}
              </span>
              {query && (
                <ButtonLink
                  href={`/receitas${category ? `?${new URLSearchParams({ categoria: category })}` : ""}`}
                  size="small"
                  variant="secondary"
                >
                  <Icon name="close" size={16} /> Limpar busca
                </ButtonLink>
              )}
            </div>
          )
        }
      />
      <RecipeCategoryFilter category={category} onChange={changeCategory} />
      <div id="recipeCatalogResults">
        {selection.visible.length > 0 ? (
          <div className={styles.catalog__grid}>
            {selection.visible.map((item) => (
              <div key={item.slug}>{item.card}</div>
            ))}
          </div>
        ) : (
          <div className={styles.catalog__empty}>
            <h3>Nenhuma receita por aqui ainda.</h3>
            <p>Tente outro ingrediente ou explore todas as categorias.</p>
            {category && (
              <Button onClick={() => changeCategory("")}>
                Ver todas as categorias
              </Button>
            )}
          </div>
        )}
      </div>
      {!home && (
        <RecipePagination
          page={selection.page}
          totalPages={selection.totalPages}
          category={category}
          query={query}
          totalItems={selection.filtered.length}
          pageSize={selection.pageSize}
        />
      )}
      {structuredData && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "ItemList",
            itemListElement: selection.visible.map((item, index) => ({
              "@type": "ListItem",
              position: index + 1,
              url: item.url,
            })),
          }}
        />
      )}
    </section>
  );
};
