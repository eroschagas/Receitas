import { test } from "node:test";
import assert from "node:assert/strict";
import { ingredientSchema, IngredientScaling } from "../src/domain/ingredient";
import { RecipeInstructions } from "../src/domain/RecipeInstructions";
import { Recipe, recipeSchema } from "../src/domain/recipe";
import { recipeFixture } from "./fixtures/recipe";
import { recipeJsonLd } from "../src/lib/seo";

const ingredients = [
  { id: 1, name: "shoyu", quantity: 10, unit: "ml", note: "proteína" },
  { id: 2, name: "shoyu", quantity: 70, unit: "ml", note: "molho" },
  { id: 3, name: "cebola", quantity: 0.5, unit: null },
  { id: 4, name: "água", quantity: null, unit: null, note: "até cobrir" },
];
const steps = [
  {
    title: "Tempere a proteína",
    text: "Misture {{quantity:1}} de shoyu e reserve por 10 minutos.",
  },
  {
    title: "Prepare o molho",
    text: "Adicione {{quantity:2}} de shoyu e {{quantity:3}} cebola. Aqueça a 100 °C por 5 minutos.",
  },
];

test("IDs são obrigatórios no contrato, únicos e sequenciais por receita", () => {
  const input = { ...recipeFixture, ingredients, steps };
  assert(recipeSchema.safeParse(input).success);
  [0, -1, 1.5, undefined].forEach((id) =>
    assert.equal(
      ingredientSchema.safeParse({ ...ingredients[0], id }).success,
      false,
    ),
  );
  [
    [1, 1, 3, 4],
    [1, 3, 4, 5],
    [2, 1, 3, 4],
  ].forEach((ids) => {
    assert.equal(
      recipeSchema.safeParse({
        ...input,
        ingredients: ingredients.map((ingredient, index) => ({
          ...ingredient,
          id: ids[index],
        })),
      }).success,
      false,
    );
  });
  assert(new Recipe(input));
  assert(new Recipe({ ...input, slug: "outra-receita" }));
});

test("resolve por ID mesmo com nomes repetidos ou ordem diferente, sem alterar tempo e temperatura", () => {
  const renderer = new RecipeInstructions([...ingredients].reverse());
  const result = renderer.renderSteps(steps, 2);
  assert.equal(
    result[0].text,
    "Misture 20 ml de shoyu e reserve por 10 minutos.",
  );
  assert.equal(
    result[1].text,
    "Adicione 140 ml de shoyu e 1 cebola. Aqueça a 100 °C por 5 minutos.",
  );
  assert.equal(
    new IngredientScaling([...ingredients].reverse()).factorFor(2, 35),
    0.5,
  );
  assert.equal(
    renderer.renderSteps(steps)[1].text,
    "Adicione 70 ml de shoyu e 0,5 cebola. Aqueça a 100 °C por 5 minutos.",
  );
});

test("recusa referências inexistentes, null, malformadas, quantidades fixas e unidades duplicadas", () => {
  [
    "{{quantity:99}}",
    "{{quantity:4}}",
    "{{quantity:0}}",
    "{{quantity:01}}",
    "{{quantity:1.5}}",
    "{{quantity: 1}}",
    "{{quantity:1}",
    "{quantity:1}",
    "{{outro:1}}",
    "10 ml de shoyu",
    "{{quantity:1}} ml de shoyu",
  ].forEach((token) => {
    const result = recipeSchema.safeParse({
      ...recipeFixture,
      ingredients,
      steps: [{ title: "Misture tudo", text: `Adicione ${token} à panela.` }],
    });
    assert.equal(result.success, false, token);
    if (!result.success)
      assert(
        result.error.issues.some(
          (issue) => issue.path.join(".") === "steps.0.text",
        ),
      );
  });
  assert.throws(
    () =>
      new Recipe({
        ...recipeFixture,
        steps,
        ingredients: ingredients.map(({ id, ...ingredient }) => ingredient),
      }),
  );
});

test("referências no título também são resolvidas e o JSON-LD nunca contém tokens", () => {
  const recipe = new Recipe({
    ...recipeFixture,
    ingredients,
    steps: [
      {
        title: "Use {{quantity:3}} cebola",
        text: "Adicione {{quantity:2}} de shoyu ao molho.",
      },
    ],
  });
  const schema = recipeJsonLd(recipe);
  assert.equal(schema.recipeInstructions[0].name, "Use 0,5 cebola");
  assert.equal(
    schema.recipeInstructions[0].text,
    "Adicione 70 ml de shoyu ao molho.",
  );
  assert(!JSON.stringify(schema).includes("{{"));
  assert.equal(
    recipe.data.steps[0].text,
    "Adicione {{quantity:2}} de shoyu ao molho.",
  );
});

test("contagens de ingredientes usam tokens, sem confundir nomes com unidades", () => {
  const items = [{ id: 1, name: "gema de ovo", quantity: 1, unit: null }];
  const instructions = new RecipeInstructions(items);
  assert.equal(
    instructions.validate("Adicione {{quantity:1}} gema de ovo.").length,
    0,
  );
  assert.equal(
    instructions.render("Adicione {{quantity:1}} gema de ovo."),
    "Adicione 1 gema de ovo.",
  );
  ["Adicione 1 gema de ovo.", "Adicione uma gema de ovo."].forEach((text) =>
    assert(instructions.validate(text).length > 0),
  );
});

test("a leitura antiga continua possível, mas o schema de publicação exige IDs", () => {
  const old = {
    ...recipeFixture,
    ingredients: ingredients.map(({ id, ...ingredient }) => ingredient),
    steps: [
      {
        title: "Misture tudo",
        text: "Adicione 10 ml de shoyu e deixe descansar.",
      },
    ],
  };
  assert.equal(recipeSchema.safeParse(old).success, false);
  assert.deepEqual(
    new Recipe(old).ingredients.map((ingredient) => ingredient.id),
    [1, 2, 3, 4],
  );
});
