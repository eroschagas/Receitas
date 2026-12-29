import { test } from "node:test";
import assert from "node:assert/strict";
import { RecipeProgress } from "../src/domain/RecipeProgress";
import { Recipe } from "../src/domain/recipe";
import { recipeJsonLd } from "../src/lib/seo";
import { recipeFixture } from "./fixtures/recipe";

const ingredients = [
  { id: 1, name: "shoyu", quantity: 10, unit: "ml" },
  { id: 2, name: "shoyu", quantity: 70, unit: "ml", note: "molho" },
  { id: 3, name: "água", quantity: null, unit: null },
];

test("limpar checks preserva a referência, a quantidade e o estado das dicas no cookie", () => {
  const progress = new RecipeProgress("yakisoba", ingredients)
    .withChecked(1, true)
    .withChecked(2, true)
    .withReference(2)
    .withQuantity(140)
    .withTipsExpanded(false)
    .clearChecked();
  const restored = RecipeProgress.fromCookie(
    "yakisoba",
    ingredients,
    progress.serialize(),
  );
  assert.deepEqual(restored.data.checkedIds, []);
  assert.equal(restored.data.referenceIngredientId, 2);
  assert.equal(restored.data.quantity, 140);
  assert.equal(restored.factor, 2);
  assert.equal(restored.data.tipsExpanded, false);
});

test("salva as dicas por receita sem perder checks e proporção", () => {
  const progress = new RecipeProgress("yakisoba", ingredients)
    .withChecked(1, true)
    .withReference(2)
    .withQuantity(140)
    .withTipsExpanded(false);
  const restored = RecipeProgress.fromCookie(
    "yakisoba",
    ingredients,
    progress.serialize(),
  );
  assert.equal(restored.data.tipsExpanded, false);
  assert.deepEqual(restored.data.checkedIds, [1]);
  assert.equal(restored.factor, 2);
  assert.equal(restored.withReference(null).data.tipsExpanded, false);
  assert.equal(
    RecipeProgress.fromCookie("massa-fresca", ingredients, progress.serialize())
      .data.tipsExpanded,
    true,
  );
});

test("dicas fechadas mantêm o cookie mesmo sem outros dados e sobrevivem à revisão de ingredientes", () => {
  const closed = new RecipeProgress("yakisoba", ingredients).withTipsExpanded(
    false,
  );
  assert.equal(closed.isEmpty, false);
  assert.equal(closed.withTipsExpanded(true).isEmpty, true);
  const revised = RecipeProgress.fromCookie(
    "yakisoba",
    ingredients.map((item) => ({ ...item, name: `${item.name} novo` })),
    closed.withChecked(1, true).serialize(),
  );
  assert.equal(revised.data.tipsExpanded, false);
  assert.deepEqual(revised.data.checkedIds, []);
  assert.equal(revised.factor, 1);
});

test("cookies anteriores sem tipsExpanded preservam o progresso e abrem as dicas por padrão", () => {
  const progress = new RecipeProgress("yakisoba", ingredients)
    .withChecked(1, true)
    .withReference(2)
    .withQuantity(140);
  const { tipsExpanded, ...old } = progress.data;
  const restored = RecipeProgress.fromCookie(
    "yakisoba",
    ingredients,
    encodeURIComponent(JSON.stringify(old)),
  );
  assert.equal(restored.data.tipsExpanded, true);
  assert.deepEqual(restored.data.checkedIds, [1]);
  assert.equal(restored.factor, 2);
});

test("restaura checks por ID, referência e quantidade serializados no cookie", () => {
  const original = new RecipeProgress("yakisoba", ingredients)
    .withChecked(3, true)
    .withChecked(1, true)
    .withReference(2)
    .withQuantity(140);
  const restored = RecipeProgress.fromCookie(
    "yakisoba",
    ingredients,
    original.serialize(),
  );
  assert.deepEqual(restored.data.checkedIds, [1, 3]);
  assert.equal(restored.data.referenceIngredientId, 2);
  assert.equal(restored.data.quantity, 140);
  assert.equal(restored.factor, 2);
  assert.deepEqual(
    RecipeProgress.fromCookie(
      "yakisoba",
      ingredients,
      decodeURIComponent(original.serialize()),
    ).data,
    restored.data,
  );
});

test("progresso é isolado por receita e descarta revisões com IDs renumerados", () => {
  const saved = new RecipeProgress("yakisoba", ingredients)
    .withChecked(1, true)
    .withReference(2)
    .withQuantity(140)
    .serialize();
  assert.equal(
    RecipeProgress.fromCookie("massa-fresca", ingredients, saved).isEmpty,
    true,
  );
  assert.equal(
    RecipeProgress.fromCookie(
      "yakisoba",
      ingredients.map((item) =>
        item.id === 1 ? { ...item, name: "outro ingrediente" } : item,
      ),
      saved,
    ).isEmpty,
    true,
  );
  assert.notEqual(
    RecipeProgress.cookieName("yakisoba"),
    RecipeProgress.cookieName("massa-fresca"),
  );
  assert.throws(() => new RecipeProgress("../yakisoba;path=/", ingredients));
});

test("cookies corrompidos, tipos inesperados e versões desconhecidas voltam ao original", () => {
  [undefined, "", "{", "%E0%A4%A", "null", "[]", "x".repeat(5000)].forEach(
    (cookie) =>
      assert.equal(
        RecipeProgress.fromCookie("yakisoba", ingredients, cookie).isEmpty,
        true,
      ),
  );
  const initial = new RecipeProgress("yakisoba", ingredients);
  [
    { ...initial.data, version: 2 },
    { ...initial.data, quantity: -1 },
    { ...initial.data, checkedIds: ["1"] },
  ].forEach((data) =>
    assert.equal(
      new RecipeProgress("yakisoba", ingredients, data).isEmpty,
      true,
    ),
  );
});

test("filtra IDs desconhecidos e duplicados e rejeita referência sem quantidade", () => {
  const initial = new RecipeProgress("yakisoba", ingredients);
  const stored = {
    ...initial.data,
    checkedIds: [1, 1, 999, 3],
    referenceIngredientId: 3,
    quantity: 100,
  };
  const restored = new RecipeProgress("yakisoba", ingredients, stored);
  assert.deepEqual(restored.data.checkedIds, [1, 3]);
  assert.equal(restored.data.referenceIngredientId, null);
  assert.equal(restored.data.quantity, null);
  assert.equal(restored.factor, 1);
  assert.equal(
    new RecipeProgress("yakisoba", ingredients, {
      ...stored,
      referenceIngredientId: 999,
    }).factor,
    1,
  );
});

test("trocar referência preserva a proporção e restaurar mantém os checks", () => {
  const scaled = new RecipeProgress("yakisoba", ingredients)
    .withChecked(1, true)
    .withReference(2)
    .withQuantity(140);
  const switched = scaled.withReference(1);
  assert.equal(switched.factor, 2);
  assert.equal(switched.data.quantity, 20);
  const reset = switched.withReference(null);
  assert.deepEqual(reset.data.checkedIds, [1]);
  assert.equal(reset.factor, 1);
  assert.equal(reset.data.quantity, null);
  assert.equal(reset.withChecked(1, false).isEmpty, true);
  assert.deepEqual(reset.withChecked(1, true).data.checkedIds, [1]);
});

test("quantidade inválida não substitui os últimos valores válidos", () => {
  const scaled = new RecipeProgress("yakisoba", ingredients)
    .withReference(2)
    .withQuantity(140);
  [0, -1, NaN, Infinity, Number.MIN_VALUE].forEach((quantity) =>
    assert.throws(() => scaled.withQuantity(quantity)),
  );
  assert.throws(() => scaled.withReference(1).withQuantity(Number.MAX_VALUE));
  assert.equal(scaled.data.quantity, 140);
  assert.equal(scaled.factor, 2);
});

test("JSON-LD pode refletir a proporção renderizada pelo cookie no SSR", () => {
  const recipe = new Recipe({
    ...recipeFixture,
    ingredients,
    steps: [
      { title: "Prepare o molho", text: "Adicione {{quantity:2}} de shoyu." },
    ],
  });
  const schema = recipeJsonLd(recipe, () => undefined, 2);
  assert.equal(schema.recipeIngredient[1], "140 ml de shoyu (molho)");
  assert.equal(schema.recipeInstructions[0].text, "Adicione 140 ml de shoyu.");
  assert.equal(
    recipeJsonLd(recipe).recipeInstructions[0].text,
    "Adicione 70 ml de shoyu.",
  );
});
