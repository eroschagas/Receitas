export const recipeCategories = [
  "Almoço e jantar",
  "Doces",
  "Lanches",
  "Bebidas",
  "Preparo",
] as const;

export type RecipeCategory = (typeof recipeCategories)[number];
