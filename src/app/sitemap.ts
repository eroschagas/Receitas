import type { MetadataRoute } from "next";
import { getRecipes } from "@/lib/recipes";
import { absoluteUrl, isIndexable } from "@/lib/config";
import { categories } from "@/components/RecipeCatalog";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!isIndexable) return [];
  const recipes = await getRecipes();
  return [
    { url: absoluteUrl("/")! },
    { url: absoluteUrl("/receitas")! },
    ...categories
      .filter((category) =>
        recipes.some((recipe) => recipe.data.category === category),
      )
      .map((categoria) => ({
        url: absoluteUrl(`/receitas?${new URLSearchParams({ categoria })}`)!,
      })),
    ...recipes.map((recipe) => ({
      url: absoluteUrl(recipe.href)!,
      images: recipe.photos.all.map((photo) => photo.url),
      ...(recipe.data.dateModified
        ? { lastModified: recipe.data.dateModified }
        : {}),
    })),
  ];
}
