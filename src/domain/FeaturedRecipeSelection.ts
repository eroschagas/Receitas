import type { Recipe } from "./recipe";

export class FeaturedRecipeSelection {
  constructor(private readonly recipes: readonly Recipe[]) {}

  get recipe(): Recipe | undefined {
    const meals = this.recipes.filter(
      (recipe) => recipe.data.category === "Almoço e jantar",
    );
    return meals.at(-2) ?? meals.at(-1);
  }
}
