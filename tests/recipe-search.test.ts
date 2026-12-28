import { test } from "node:test";
import assert from "node:assert/strict";
import { Recipe } from "../src/domain/recipe";
import { RecipeSearchService } from "../src/services/RecipeSearchService";
import { recipeFixture } from "./fixtures/recipe";

test("autocomplete busca ingredientes e ignora acentos e caixa", () => {
  const recipe = new Recipe({
    ...recipeFixture,
    title: "Pão de ervas",
    ingredients: ["200 g de manjericão"],
  });
  const service = new RecipeSearchService([recipe]);
  assert.equal(service.search("PAO").suggestions[0].title, "Pão de ervas");
  assert.equal(
    service.search("manjericao").suggestions[0].slug,
    recipe.data.slug,
  );
  assert.deepEqual(service.search("zzz"), { suggestions: [], total: 0 });
});

test("prioriza nomes que começam com a busca e preserva o total ao limitar sugestões", () => {
  const recipes = [
    new Recipe({
      ...recipeFixture,
      slug: "molho-caseiro",
      title: "Molho caseiro",
      ingredients: ["100 g de massa"],
    }),
    new Recipe({
      ...recipeFixture,
      slug: "massa-fresca",
      title: "Massa fresca caseira",
    }),
    new Recipe({
      ...recipeFixture,
      slug: "massa-de-pizza",
      title: "Massa de pizza",
    }),
  ];
  const result = new RecipeSearchService(recipes).search("massa", 1);
  assert.equal(result.total, 3);
  assert.equal(result.suggestions.length, 1);
  assert.equal(result.suggestions[0].slug, "massa-de-pizza");
  assert.equal(result.suggestions[0].href, "/receitas/massa-de-pizza");
  assert.equal(result.suggestions[0].totalMinutes, 30);
});

test("não lista receitas para buscas vazias ou curtas nem retorna o conteúdo integral", () => {
  const service = new RecipeSearchService([new Recipe(recipeFixture)]);
  assert.deepEqual(service.search("   "), { suggestions: [], total: 0 });
  assert.deepEqual(service.search("a"), { suggestions: [], total: 0 });
  const result = service.search("teste");
  assert.ok(!("ingredients" in result.suggestions[0]));
  assert.ok(!("steps" in result.suggestions[0]));
});
