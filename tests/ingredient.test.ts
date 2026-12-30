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
import { RecipeInstructions } from "../src/domain/RecipeInstructions";

test("flexiona kani e kanis no nome, nas etapas e nos dados estruturados", () => {
  ["kani", "kanis"].forEach((name) => {
    const ingredient = new Ingredient({ name, quantity: 5, unit: null });
    assert.equal(ingredient.format(), "5 kanis");
    assert.equal(ingredient.format(0.2), "1 kani");
    assert.equal(ingredient.format(0.4), "2 kanis");
    assert.equal(ingredient.format(0.1), "0,5 kani");
    assert.equal(ingredient.data.name, name);
  });
  const ingredients = [{ id: 1, name: "kanis", quantity: 5, unit: null }];
  const steps = [
    {
      title: "Prepare o recheio",
      text: "Desfie {{quantity:1}} kanis e corte os fios em quatro partes.",
    },
  ];
  const recipe = new Recipe({ ...recipeFixture, ingredients, steps });
  const singular = recipeJsonLd(recipe, undefined, 0.2);
  assert.deepEqual(singular.recipeIngredient, ["1 kani"]);
  assert.equal(
    singular.recipeInstructions[0].text,
    "Desfie 1 kani e corte os fios em quatro partes.",
  );
  assert.equal(
    new RecipeInstructions(ingredients).renderSteps(steps, 0.4)[0].text,
    "Desfie 2 kanis e corte os fios em quatro partes.",
  );
  assert.equal(
    new Ingredient({
      name: "kani",
      quantity: null,
      unit: null,
      note: "a gosto",
    }).format(2),
    "kani (a gosto)",
  );
  assert.equal(
    new Ingredient({ name: "kani", quantity: 100, unit: "g" }).format(2),
    "200 g de kani",
  );
});

test("ajusta singular e plural das unidades conforme a quantidade proporcional", () => {
  const nori = new Ingredient({
    name: "alga nori",
    quantity: 1,
    unit: "folha",
  });
  assert.equal(nori.format(), "1 folha de alga nori");
  assert.equal(nori.format(2), "2 folhas de alga nori");
  assert.equal(nori.format(0.5), "0,5 folha de alga nori");
  assert.equal(nori.format(1.5), "1,5 folhas de alga nori");
  assert.equal(nori.quantityText(2), "2 folhas");
  assert.equal(nori.data.unit, "folha");

  [
    ["lata", "latas"],
    ["colher de sopa", "colheres de sopa"],
    ["colheres de chá", "colheres de chá"],
    ["xícara", "xícaras"],
    ["porção", "porções"],
    ["Folha", "Folhas"],
  ].forEach(([unit, expected]) => {
    const ingredient = new Ingredient({
      name: "ingrediente",
      quantity: 1,
      unit,
    });
    assert.equal(ingredient.quantityText(2), `2 ${expected}`);
  });
  assert.equal(
    new Ingredient({
      name: "azeite",
      quantity: 2,
      unit: "colheres de sopa",
    }).format(0.5),
    "1 colher de sopa de azeite",
  );
});

test("preserva abreviações, unidades desconhecidas e ingredientes sem quantidade", () => {
  ["g", "kg", "ml", "L", "medida especial"].forEach((unit) => {
    assert.equal(
      new Ingredient({ name: "ingrediente", quantity: 1, unit }).quantityText(
        2,
      ),
      `2 ${unit}`,
    );
  });
  assert.equal(
    new Ingredient({
      name: "água",
      quantity: null,
      unit: "colher",
      note: "até cobrir",
    }).format(2),
    "água (até cobrir)",
  );
});

test("instruções e JSON-LD usam o mesmo plural da lista de ingredientes", () => {
  const ingredients = [
    { id: 1, name: "alga nori", quantity: 1, unit: "folha" },
  ];
  const steps = [
    {
      title: "Prepare a alga",
      text: "Corte {{quantity:1}} de alga nori em tiras.",
    },
  ];
  assert.equal(
    new RecipeInstructions(ingredients).renderSteps(steps, 2)[0].text,
    "Corte 2 folhas de alga nori em tiras.",
  );
  const recipe = new Recipe({ ...recipeFixture, ingredients, steps });
  const structuredData = recipeJsonLd(recipe, undefined, 2);
  assert.deepEqual(structuredData.recipeIngredient, ["2 folhas de alga nori"]);
  assert.equal(
    structuredData.recipeInstructions[0].text,
    "Corte 2 folhas de alga nori em tiras.",
  );
});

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
