import "server-only";
import { cache } from "react";
import { RemoteRecipeSource } from "@/services/RemoteRecipeSource";
import { RecipeRepository } from "@/services/RecipeRepository";

const repository = new RecipeRepository(
  new RemoteRecipeSource(
    process.env.RECIPES_JSON_URL?.trim() ||
      "https://raw.githubusercontent.com/eroschagas/receitas-data/main/index.json",
  ),
);
export const getRecipes = cache(() => repository.all());
// O índice registra a ordem de cadastro: novas receitas são adicionadas ao final.
export const getLatestRecipe = cache(async () => (await getRecipes()).at(-1));
export const getRecipe = cache(async (slug: string) =>
  (await getRecipes()).find((recipe) => recipe.data.slug === slug),
);
