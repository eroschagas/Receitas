import { test } from "node:test";
import assert from "node:assert/strict";
import {
  Ingredient,
  IngredientScaling,
  ingredientSchema,
} from "../src/domain/ingredient";
import { Recipe } from "../src/domain/recipe";
import { recipeJsonLd } from "../src/lib/seo";
import { recipeFixture } from "./fixtures/recipe";

const ingredients = [
  { name: "farinha de trigo", quantity: 400, unit: "g" },
  { name: "ovos inteiros", quantity: 4, unit: null },
  { name: "cebola", quantity: 0.5, unit: null },
  { name: "suco de limão", quantity: null, unit: null, note: "a gosto" },
  { name: "água", quantity: null, unit: null, note: "até cobrir" },
].map((ingredient, index) => ({ ...ingredient, id: index + 1 }));

test("calcula a proporção pela referência e mantém ingredientes sem quantidade", () => {
  const original = new IngredientScaling(ingredients);
  const factor = original.factorFor(1, 200);
  assert.equal(factor, 0.5);
  assert.deepEqual(
    original.ingredients.map((item) => item.format(factor)),
    [
      "200 g de farinha de trigo",
      "2 ovos inteiros",
      "0,25 cebola",
      "suco de limão (a gosto)",
      "água (até cobrir)",
    ],
  );
  assert.equal(original.factorFor(2, 8), 2);
  assert.equal(original.ingredients[0].data.quantity, 400);
});

test("recusa proporções inválidas, referências sem quantidade e overflow", () => {
  const original = new IngredientScaling(ingredients);
  [0, -1, NaN, Infinity].forEach((value) =>
    assert.throws(() => original.factorFor(1, value)),
  );
  assert.throws(() => original.factorFor(4, 10));
  assert.throws(() => original.factorFor(99, 10));
  assert.throws(
    () =>
      new IngredientScaling(
        [{ name: "teste", quantity: Number.MAX_VALUE, unit: "g" }],
        2,
      ),
  );
});

test("valida números, null e slugs sem aceitar URLs arbitrárias", () => {
  assert(ingredientSchema.safeParse(ingredients[3]).success);
  [0, -1, "100", Infinity].forEach((quantity) =>
    assert.equal(
      ingredientSchema.safeParse({ ...ingredients[0], quantity }).success,
      false,
    ),
  );
  assert.equal(
    ingredientSchema.safeParse({
      ...ingredients[0],
      recipeSlug: "https://outro.site",
    }).success,
    false,
  );
  assert.equal(
    ingredientSchema.safeParse({
      ...ingredients[0],
      recipeSlug: "massa-fresca",
    }).success,
    true,
  );
});

test("preserva ingredientes legados, busca por nome e strings legíveis no JSON-LD", () => {
  assert.equal(
    new Ingredient("Suco de limão a gosto").format(2),
    "Suco de limão a gosto",
  );
  const recipe = new Recipe({
    ...recipeFixture,
    ingredients: [
      ...ingredients,
      {
        id: 6,
        name: "massa fresca",
        quantity: 500,
        unit: "g",
        recipeSlug: "massa-fresca",
      },
    ],
  });
  assert(recipe.matches("LIMAO"));
  assert(recipe.matches("massa fresca"));
  assert.equal(recipe.ingredients[5].recipeSlug, "massa-fresca");
  const schema = recipeJsonLd(recipe);
  assert.equal(schema.recipeIngredient[0], "400 g de farinha de trigo");
  assert.equal(schema.recipeIngredient[5], "500 g de massa fresca");
});
