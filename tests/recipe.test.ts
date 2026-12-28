import { test } from "node:test";
import assert from "node:assert/strict";
import { Recipe } from "../src/domain/recipe";
import { RecipeRepository } from "../src/services/RecipeRepository";
import { recipeFixture } from "./fixtures/recipe";
test("calcula tempo, URL e busca sem acentos", () => {
  const recipe = new Recipe(recipeFixture);
  assert.equal(recipe.totalMinutes, 30);
  assert.equal(recipe.href, "/receitas/receita-de-teste");
  assert.equal(recipe.matches("ALMOÇO"), true);
  assert.equal(recipe.matches("almoco"), true);
  assert.equal(recipe.matches("ingrediente de teste"), true);
  assert.equal(recipe.matches("ingrediente inexistente"), false);
});
test("recusa receitas incompletas", () => {
  assert.throws(() => new Recipe({ slug: "teste" }));
});

test("aceita Doces, Bebidas e Preparo e recusa categorias fora do contrato", () => {
  ["Doces", "Bebidas", "Preparo"].forEach((category) => {
    assert.equal(
      new Recipe({ ...recipeFixture, category }).data.category,
      category,
    );
  });
  assert.throws(() => new Recipe({ ...recipeFixture, category: "Sobremesas" }));
  assert.throws(
    () => new Recipe({ ...recipeFixture, category: "Café da manhã" }),
  );
});

test("o repositório recusa slugs duplicados", async () => {
  const repository = new RecipeRepository({
    load: async () => [recipeFixture, recipeFixture],
  });
  await assert.rejects(() => repository.all(), /slugs.*duplicados/);
});

test("o repositório propaga falhas da fonte sem conteúdo local", async () => {
  const repository = new RecipeRepository({
    load: async () => {
      throw new Error("GitHub indisponível");
    },
  });
  await assert.rejects(() => repository.all(), /GitHub indisponível/);
});
