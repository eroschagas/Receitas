import "server-only";
import { cache } from "react";
import { RemoteRecipeSource } from "@/services/RemoteRecipeSource";
import { RecipeRepository } from "@/services/RecipeRepository";
import { FeaturedRecipeSelection } from "@/domain/FeaturedRecipeSelection";

const repository = new RecipeRepository(
  new RemoteRecipeSource(
    process.env.RECIPES_JSON_URL?.trim() ||
      "https://raw.githubusercontent.com/eroschagas/receitas-data/main/index.json",
  ),
);
export const getRecipes = cache(() => repository.all());
// O índice registra a ordem de cadastro: novas receitas são adicionadas ao final.
export const getFeaturedRecipe = cache(
  async () => new FeaturedRecipeSelection(await getRecipes()).recipe,
);
export const getRecipe = cache(async (slug: string) =>
  (await getRecipes()).find((recipe) => recipe.data.slug === slug),
);
