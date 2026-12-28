import { test } from "node:test";
import assert from "node:assert/strict";
import { Recipe } from "../src/domain/recipe";
import { recipeImagesSchema } from "../src/domain/recipe-images";
import { recipeJsonLd, pageMetadata } from "../src/lib/seo";
import { RecipeSeoReview } from "../src/services/RecipeSeoReview";
import { recipeFixture } from "./fixtures/recipe";
import { recipeImagesFixture } from "./fixtures/recipe-images";

test("a receita exige foto, aceita o formato antigo e prioriza as três variantes", () => {
  assert.throws(() => new Recipe({ ...recipeFixture, image: undefined }));
  const legacy = new Recipe(recipeFixture);
  assert.equal(legacy.photos.select("wide").url, recipeFixture.image);
  const recipe = new Recipe({
    ...recipeFixture,
    image: undefined,
    images: recipeImagesFixture,
  });
  assert.equal(recipe.photos.select("wide").url, recipeImagesFixture.wide.url);
  assert.equal(recipe.photos.all.length, 3);
});

test("rejeita dimensão, proporção e URLs inválidas ou duplicadas", () => {
  assert.equal(recipeImagesSchema.safeParse(recipeImagesFixture).success, true);
  const invalid = [
    {
      ...recipeImagesFixture,
      square: { ...recipeImagesFixture.square, height: 900 },
    },
    {
      ...recipeImagesFixture,
      square: { ...recipeImagesFixture.square, width: 100, height: 100 },
    },
    {
      ...recipeImagesFixture,
      wide: { ...recipeImagesFixture.wide, url: "http://example.com/test.jpg" },
    },
    {
      ...recipeImagesFixture,
      wide: {
        ...recipeImagesFixture.wide,
        url: recipeImagesFixture.square.url,
      },
    },
    { square: recipeImagesFixture.square },
  ];
  invalid.forEach((images) =>
    assert.equal(recipeImagesSchema.safeParse(images).success, false),
  );
});

test("JSON-LD usa fotos reais declaradas, autoria, URLs estáveis e inclui o descanso", () => {
  const recipe = new Recipe({
    ...recipeFixture,
    images: recipeImagesFixture,
    restMinutes: 15,
    yieldText: "8 unidades",
    cuisine: "Brasileira",
    author: {
      type: "Organization",
      name: "Cozinha de teste",
      url: "https://example.com/autoria",
    },
    datePublished: "2026-01-10",
    dateModified: "2026-01-11",
    source: { name: "Fonte de teste", url: "https://example.com/fonte" },
    tags: ["Brasileira", "Almoço e jantar", "caseiro", "caseiro"],
  });
  const schema = recipeJsonLd(
    recipe,
    (path) => new URL(path, "https://example.com").href,
  );
  assert.equal(schema.totalTime, "PT45M");
  assert.equal(schema.author?.["@type"], "Organization");
  assert.equal(schema.author?.url, "https://example.com/autoria");
  assert.equal(schema.image.length, 3);
  assert.equal(schema.image[2].width, 1600);
  assert.equal(schema.image[2].url, recipeImagesFixture.wide.url);
  assert.equal(
    schema["@id"],
    "https://example.com/receitas/receita-de-teste#recipe",
  );
  assert.equal(
    schema.recipeInstructions[0].url,
    "https://example.com/receitas/receita-de-teste#passo-1",
  );
  assert.deepEqual(schema.recipeYield, ["2", "8 unidades"]);
  assert.equal(schema.recipeCuisine, "Brasileira");
  assert.equal(schema.keywords, "caseiro");
  assert.equal(schema.isBasedOn?.url, "https://example.com/fonte");
  assert.ok(!("aggregateRating" in schema));
  assert.ok(!("nutrition" in schema));
});

test("não fabrica dados opcionais nem URLs de produção", () => {
  const schema = recipeJsonLd(new Recipe(recipeFixture), () => undefined);
  assert.equal(schema.author, undefined);
  assert.equal(schema.datePublished, undefined);
  assert.equal(schema.url, undefined);
  assert.equal(schema["@id"], undefined);
  assert.equal(schema.recipeYield, "2");
});

test("metadados sociais mantêm dimensões e permitem prévias grandes", () => {
  const metadata = pageMetadata(
    "Receita de teste",
    "Descrição de teste",
    "/receitas/teste",
    recipeImagesFixture.wide,
  );
  assert.deepEqual(metadata.openGraph?.images, [
    { ...recipeImagesFixture.wide, alt: "Receita de teste" },
  ]);
  assert.ok(
    typeof metadata.robots === "object" &&
      metadata.robots?.["max-image-preview"] === "large",
  );
});

test("rejeita datas incoerentes e aceita preparo zero quando existe cozimento", () => {
  assert.throws(
    () =>
      new Recipe({
        ...recipeFixture,
        datePublished: "2026-02-01",
        dateModified: "2026-01-01",
      }),
  );
  assert.throws(
    () => new Recipe({ ...recipeFixture, prepMinutes: 0, cookMinutes: 0 }),
  );
  assert.equal(
    new Recipe({ ...recipeFixture, prepMinutes: 0 }).totalMinutes,
    20,
  );
});

test("auditoria distingue melhorias recomendadas de exigências do schema", () => {
  const review = new RecipeSeoReview();
  assert.ok(
    review
      .review(new Recipe(recipeFixture))
      .some((issue) => issue.startsWith("P1:")),
  );
  const complete = new Recipe({
    ...recipeFixture,
    images: recipeImagesFixture,
    author: "Autor de teste",
    datePublished: "2026-01-01",
    cuisine: "Brasileira",
  });
  assert.deepEqual(review.review(complete), []);
});
