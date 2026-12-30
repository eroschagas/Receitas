import { test } from "node:test";
import assert from "node:assert/strict";
import { Recipe, recipeSchema } from "../src/domain/recipe";
import { RecipeInstructions } from "../src/domain/RecipeInstructions";
import { RecipeProgress } from "../src/domain/RecipeProgress";
import { RecipeFlavorSelection } from "../src/domain/RecipeFlavorSelection";
import { recipeJsonLd } from "../src/lib/seo";
import { recipeFlavorsFixture } from "./fixtures/recipe-flavors";

test("restaura a seleção de sabor do cookie e compõe o progresso e JSON-LD correspondentes", () => {
  const recipe = new Recipe(recipeFlavorsFixture);
  const saved = recipe.selectFlavor("kani").serialize();
  const restored = RecipeFlavorSelection.fromCookie(recipe.data, saved);
  assert.equal(restored.flavor?.id, "kani");
  assert.equal(
    RecipeFlavorSelection.fromCookie(recipe.data, "%6Bani").flavor?.id,
    "kani",
  );
  const savedProgress = new RecipeProgress(
    recipe.data.slug,
    restored.ingredients,
  )
    .withReference(4)
    .withQuantity(10);
  const progress = RecipeProgress.fromCookie(
    recipe.data.slug,
    restored.ingredients,
    savedProgress.serialize(),
  );
  const data = recipeJsonLd(
    recipe,
    (path) => `https://example.com${path}`,
    progress.factor,
    restored.flavor?.id,
  );
  assert(data.recipeIngredient.includes("10 kanis"));
  assert(
    !data.recipeIngredient.some((ingredient) => ingredient.includes("atum")),
  );
});

test("sem cookie válido ou quando o sabor é removido, seleciona o primeiro disponível", () => {
  const recipe = new Recipe(recipeFlavorsFixture);
  [undefined, "", "inexistente", "%", "%E0%A4%A", "kani".repeat(1100)].forEach(
    (cookie) => {
      assert.equal(
        RecipeFlavorSelection.fromCookie(recipe.data, cookie).flavor?.id,
        "atum",
      );
    },
  );
  const withoutKani = {
    ...recipe.data,
    flavors: recipe.data.flavors!.filter((flavor) => flavor.id !== "kani"),
  };
  assert.equal(
    RecipeFlavorSelection.fromCookie(withoutKani, "kani").flavor?.id,
    "atum",
  );
  assert.equal(
    RecipeFlavorSelection.fromCookie(
      { ...recipe.data, flavors: undefined },
      "kani",
    ).flavor,
    undefined,
  );
});

test("o cookie de seleção é isolado por receita e separado dos cookies de progresso", () => {
  assert.equal(
    RecipeFlavorSelection.cookieName("onigiri"),
    "recipe_flavor_onigiri",
  );
  assert.notEqual(
    RecipeFlavorSelection.cookieName("onigiri"),
    RecipeFlavorSelection.cookieName("outra-receita"),
  );
  assert.notEqual(
    RecipeFlavorSelection.cookieName("onigiri"),
    RecipeProgress.cookieName("onigiri", "kani"),
  );
});

test("compõe a base com o primeiro sabor sem duplicar ou alterar os dados", () => {
  const recipe = new Recipe(recipeFlavorsFixture);
  const before = JSON.stringify(recipe.data);
  const selected = recipe.selectFlavor();
  assert.equal(selected.flavor?.id, "atum");
  assert.deepEqual(
    selected.ingredients.map((ingredient) => ingredient.id),
    [1, 2, 3],
  );
  assert.deepEqual(
    selected.steps.map((step) => step.title),
    ["Prepare a base", "Prepare o atum", "Monte a base"],
  );
  assert.deepEqual(
    recipe.selectFlavor("kani").ingredients.map((ingredient) => ingredient.id),
    [1, 4, 5, 6],
  );
  assert.equal(recipe.selectFlavor("inexistente").flavor?.id, "atum");
  assert.equal(JSON.stringify(recipe.data), before);
});

test("a proporção usa somente a base e o sabor escolhido, preservando a gosto", () => {
  const selection = new Recipe(recipeFlavorsFixture).selectFlavor("kani");
  const progress = new RecipeProgress("teste", selection.ingredients)
    .withReference(4)
    .withQuantity(10);
  const steps = new RecipeInstructions(selection.ingredients).renderSteps(
    selection.steps,
    progress.factor,
  );
  assert.equal(progress.factor, 2);
  assert.equal(steps[0].text, "Separe 1.000 g de arroz cozido.");
  assert.equal(
    steps[1].text,
    "Desfie 10 kanis e corte em quatro partes. Misture com 40 g de maionese e sriracha a gosto.",
  );
  assert.equal(selection.ingredients.at(-1)?.quantity, null);
  assert(!JSON.stringify(steps).includes("atum"));
});

test("recusa IDs repetidos, lacunas, sabores duplicados e posições de inserção inválidas", () => {
  const invalid = [
    { ...recipeFlavorsFixture, flavors: [] },
    { ...recipeFlavorsFixture, flavorStepIndex: undefined },
    { ...recipeFlavorsFixture, flavorStepIndex: 3 },
    { ...recipeFlavorsFixture, flavorStepIndex: -1 },
    { ...recipeFlavorsFixture, flavorStepIndex: 0.5 },
    {
      ...recipeFlavorsFixture,
      flavors: recipeFlavorsFixture.flavors.map((flavor) => ({
        ...flavor,
        id: "atum",
      })),
    },
    {
      ...recipeFlavorsFixture,
      flavors: recipeFlavorsFixture.flavors.map((flavor) => ({
        ...flavor,
        ingredients: flavor.ingredients.map((ingredient) => ({
          ...ingredient,
          id: 1,
        })),
      })),
    },
    {
      ...recipeFlavorsFixture,
      flavors: recipeFlavorsFixture.flavors.map((flavor) => ({
        ...flavor,
        ingredients: flavor.ingredients.map((ingredient) => ({
          ...ingredient,
          id: ingredient.id + 1,
        })),
      })),
    },
  ];
  invalid.forEach((input) =>
    assert.equal(recipeSchema.safeParse(input).success, false),
  );
  const { flavors: _flavors, ...withoutFlavors } = recipeFlavorsFixture;
  assert.equal(recipeSchema.safeParse(withoutFlavors).success, false);
});

test("a base não referencia sabores e um sabor não referencia ingredientes de outro", () => {
  [
    {
      ...recipeFlavorsFixture,
      steps: [
        { title: "Base inválida", text: "Adicione {{quantity:2}} de atum." },
      ],
    },
    {
      ...recipeFlavorsFixture,
      flavors: recipeFlavorsFixture.flavors.map((flavor) =>
        flavor.id === "atum"
          ? {
              ...flavor,
              steps: [
                {
                  title: "Outro sabor",
                  text: "Use {{quantity:4}} kanis no recheio.",
                },
              ],
            }
          : flavor,
      ),
    },
    {
      ...recipeFlavorsFixture,
      flavors: recipeFlavorsFixture.flavors.map((flavor) =>
        flavor.id === "kani"
          ? {
              ...flavor,
              steps: [
                {
                  title: "Quantidade null",
                  text: "Adicione {{quantity:6}} de sriracha.",
                },
              ],
            }
          : flavor,
      ),
    },
  ].forEach((input) =>
    assert.equal(recipeSchema.safeParse(input).success, false),
  );
});

test("JSON-LD inclui uma receita completa e somente o sabor selecionado", () => {
  const recipe = new Recipe(recipeFlavorsFixture);
  const resolve = (path: string) => `https://example.com${path}`;
  const defaultData = recipeJsonLd(recipe, resolve);
  const kaniData = recipeJsonLd(recipe, resolve, 2, "kani");
  assert.equal(defaultData.name, recipe.data.title);
  assert(
    defaultData.recipeIngredient.some((ingredient) =>
      ingredient.includes("atum"),
    ),
  );
  assert(
    !defaultData.recipeIngredient.some((ingredient) =>
      ingredient.includes("kanis"),
    ),
  );
  assert(kaniData.recipeIngredient.includes("10 kanis"));
  assert(kaniData.recipeIngredient.includes("40 g de maionese"));
  assert(
    !kaniData.recipeIngredient.some((ingredient) =>
      ingredient.includes("atum"),
    ),
  );
  assert.equal(kaniData.recipeInstructions.length, 3);
  assert(!JSON.stringify(kaniData).includes("{{quantity:"));
  assert.equal(
    kaniData.recipeInstructions[1].url,
    "https://example.com/receitas/receita-de-teste#passo-2",
  );
});

test("busca encontra os sabores e seus ingredientes mesmo com outro sabor como padrão", () => {
  const recipe = new Recipe(recipeFlavorsFixture);
  assert(recipe.matches("kani"));
  assert(recipe.matches("sriracha"));
  assert(recipe.matches("Atum"));
});

test("cookies de cada sabor têm nomes distintos e mantêm o formato das receitas sem sabores", () => {
  assert.equal(RecipeProgress.cookieName("onigiri"), "recipe_progress_onigiri");
  assert.equal(
    RecipeProgress.cookieName("onigiri", "atum"),
    "recipe_progress_onigiri_atum",
  );
  assert.equal(
    RecipeProgress.cookieName("onigiri", "kani"),
    "recipe_progress_onigiri_kani",
  );
  const recipe = new Recipe(recipeFlavorsFixture);
  const atum = recipe.selectFlavor("atum");
  const kani = recipe.selectFlavor("kani");
  const progress = new RecipeProgress("onigiri", atum.ingredients)
    .withChecked(2, true)
    .withReference(2)
    .withQuantity(2);
  const restored = RecipeProgress.fromCookie(
    "onigiri",
    atum.ingredients,
    progress.serialize(),
  );
  assert.deepEqual(restored.data.checkedIds, [2]);
  assert.equal(restored.factor, 2);
  const otherFlavor = RecipeProgress.fromCookie(
    "onigiri",
    kani.ingredients,
    progress.serialize(),
  );
  assert.deepEqual(otherFlavor.data.checkedIds, []);
  assert.equal(otherFlavor.factor, 1);
});
