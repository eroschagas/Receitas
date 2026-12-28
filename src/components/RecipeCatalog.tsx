import type { Recipe } from "@/domain/recipe";
import { absoluteUrl, siteUrl } from "@/lib/config";
import { RecipeCard } from "./RecipeCard";
import { RecipeCatalogContent } from "./RecipeCatalogContent";

export const RecipeCatalog = ({
  recipes,
  query = "",
  category = "",
  home = false,
  page = 1,
}: {
  recipes: Recipe[];
  query?: string;
  category?: string;
  home?: boolean;
  page?: number;
}) => (
  <RecipeCatalogContent
    key={JSON.stringify([query, category, page])}
    query={query}
    initialCategory={category}
    home={home}
    initialPage={page}
    structuredData={!!siteUrl}
    items={[...recipes]
      .reverse()
      .filter((recipe) => recipe.matches(query))
      .map((recipe) => ({
        slug: recipe.data.slug,
        category: recipe.data.category,
        url: absoluteUrl(recipe.href),
        card: <RecipeCard key={recipe.data.slug} recipe={recipe} />,
      }))}
  />
);
