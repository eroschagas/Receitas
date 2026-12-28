import type { Recipe } from "../domain/recipe";
import type { RecipeSearchResult } from "../domain/recipe-search";

const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

export class RecipeSearchService {
  constructor(private readonly recipes: Recipe[]) {}

  search(query: string, limit = 5): RecipeSearchResult {
    const term = normalize(query);
    if (term.length < 2) return { suggestions: [], total: 0 };
    const matches = this.recipes
      .filter((recipe) => recipe.matches(term))
      .sort((first, second) => {
        const firstStarts = normalize(first.data.title).startsWith(term);
        const secondStarts = normalize(second.data.title).startsWith(term);
        return (
          Number(secondStarts) - Number(firstStarts) ||
          first.data.title.localeCompare(second.data.title, "pt-BR")
        );
      });
    return {
      total: matches.length,
      suggestions: matches
        .slice(0, Math.max(0, Math.min(limit, 10)))
        .map((recipe) => ({
          slug: recipe.data.slug,
          title: recipe.data.title,
          href: recipe.href,
          category: recipe.data.category,
          totalMinutes: recipe.totalMinutes,
          imageUrl: recipe.photos.select("square").url,
          imageAlt: recipe.data.imageAlt,
        })),
    };
  }
}
