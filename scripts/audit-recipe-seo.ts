import { RemoteRecipeSource } from "../src/services/RemoteRecipeSource";
import { RecipeRepository } from "../src/services/RecipeRepository";
import { RecipeSeoReview } from "../src/services/RecipeSeoReview";

const audit = async () => {
  const repository = new RecipeRepository(
    new RemoteRecipeSource(
      process.env.RECIPES_JSON_URL?.trim() ||
        "https://raw.githubusercontent.com/eroschagas/receitas-data/main/index.json",
    ),
  );
  const review = new RecipeSeoReview();
  const recipes = await repository.all();
  recipes.forEach((recipe) => {
    const issues = review.review(recipe);
    console.log(
      `${recipe.data.title}: ${issues.length ? "melhorias recomendadas" : "campos editoriais preenchidos"}`,
    );
    issues.forEach((issue) => console.log(`  ${issue}`));
  });
  console.log(
    "A auditoria valida dados e dimensões declaradas; não confirma visualmente a foto, sua disponibilidade, os recortes ou a elegibilidade no Google.",
  );
};

audit().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
