import { Recipe } from "../domain/recipe";
import type { RecipeSource } from "../domain/recipe-source";

export class RecipeRepository {
  constructor(private readonly source: RecipeSource) {}

  async all(): Promise<Recipe[]> {
    const recipes = (await this.source.load()).map((data) => new Recipe(data));
    if (
      new Set(recipes.map((recipe) => recipe.data.slug)).size !== recipes.length
    ) {
      throw new Error("Há slugs de receitas duplicados.");
    }
    return recipes;
  }
}
