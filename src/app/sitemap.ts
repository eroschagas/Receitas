import type { MetadataRoute } from "next";
import { getRecipes } from "@/lib/recipes";
import { absoluteUrl, isIndexable } from "@/lib/config";
import { recipeCategories } from "@/domain/recipe-categories";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!isIndexable) return [];
  const recipes = await getRecipes();
  return [
    { url: absoluteUrl("/")! },
    ...["", ...recipeCategories]
      .filter(
        (category) =>
          !category ||
          recipes.some((recipe) => recipe.data.category === category),
      )
      .flatMap((categoria) => {
        const count = recipes.filter(
          (recipe) => !categoria || recipe.data.category === categoria,
        ).length;
        return Array.from(
          { length: Math.max(1, Math.ceil(count / 9)) },
          (_, index) => {
            const params = new URLSearchParams();
            if (categoria) params.set("categoria", categoria);
            if (index > 0) params.set("pagina", String(index + 1));
            return {
              url: absoluteUrl(`/receitas${params.size ? `?${params}` : ""}`)!,
            };
          },
        );
      }),
    ...recipes.map((recipe) => ({
      url: absoluteUrl(recipe.href)!,
      images: recipe.photos.all.map((photo) => photo.url),
      ...(recipe.data.dateModified
        ? { lastModified: recipe.data.dateModified }
        : {}),
    })),
  ];
}
