import { test } from "node:test";
import assert from "node:assert/strict";
import { FeaturedRecipeSelection } from "../src/domain/FeaturedRecipeSelection";
import { Recipe } from "../src/domain/recipe";
import { recipeFixture } from "./fixtures/recipe";

test("destaca a segunda receita mais recente de almoço e jantar pela ordem do índice", () => {
  const first = new Recipe({
    ...recipeFixture,
    slug: "primeira-refeicao",
    datePublished: "2026-12-20",
  });
  const second = new Recipe({
    ...recipeFixture,
    slug: "segunda-refeicao",
    datePublished: "2026-01-10",
  });
  const third = new Recipe({ ...recipeFixture, slug: "terceira-refeicao" });
  const fourth = new Recipe({ ...recipeFixture, slug: "quarta-refeicao" });
  const preparation = new Recipe({ ...recipeFixture, category: "Preparo" });
  const recipes = [
    preparation,
    first,
    preparation,
    second,
    third,
    fourth,
    preparation,
  ];
  assert.equal(new FeaturedRecipeSelection(recipes).recipe, third);
  assert.equal(new FeaturedRecipeSelection([first, second]).recipe, first);
  assert.equal(recipes[0], preparation);
  assert.equal(recipes[1], first);
});

test("usa a única receita elegível e não destaca outras categorias", () => {
  const meal = new Recipe(recipeFixture);
  const sweet = new Recipe({ ...recipeFixture, category: "Doces" });
  assert.equal(new FeaturedRecipeSelection([sweet, meal, sweet]).recipe, meal);
  assert.equal(new FeaturedRecipeSelection([sweet]).recipe, undefined);
  assert.equal(new FeaturedRecipeSelection([]).recipe, undefined);
});
