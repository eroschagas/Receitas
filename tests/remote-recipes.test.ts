import { test } from "node:test";
import assert from "node:assert/strict";
import { RemoteRecipeSource } from "../src/services/RemoteRecipeSource";
import { Recipe } from "../src/domain/recipe";
import { recipeFixture } from "./fixtures/recipe";

const indexUrl =
  "https://raw.githubusercontent.com/test-owner/test-repo/main/index.json";

test("lê um índice e arquivos separados em subpastas sem cache", async () => {
  const manifest = {
    version: 1,
    recipes: ["recipes/testes/receita-de-teste.json"],
  };
  const calls: string[] = [];
  const fetcher: typeof fetch = async (input, options) => {
    const url = input.toString();
    calls.push(url);
    assert.equal(options?.cache, "no-store");
    if (url === indexUrl) return Response.json(manifest);
    assert.equal(url, new URL(manifest.recipes[0], indexUrl).href);
    return Response.json(recipeFixture);
  };
  const recipes = (await new RemoteRecipeSource(indexUrl, fetcher).load()).map(
    (data) => new Recipe(data),
  );
  assert.equal(recipes.length, manifest.recipes.length);
  assert.equal(recipes[0].data.slug, recipeFixture.slug);
  assert.equal(calls.length, 2);
});

test("continua aceitando um array de receitas", async () => {
  const fetcher: typeof fetch = async () =>
    Response.json([{ slug: "exemplo" }]);
  assert.deepEqual(await new RemoteRecipeSource(indexUrl, fetcher).load(), [
    { slug: "exemplo" },
  ]);
});

test("recusa índices inválidos, caminhos externos, repetidos e travessia de pastas", async () => {
  const invalid = [
    {},
    { version: 2, recipes: [] },
    { version: 1, recipes: [1] },
    { version: 1, recipes: ["../outra.json"] },
    { version: 1, recipes: ["https://other.test/recipe.json"] },
    { version: 1, recipes: ["/outra.json"] },
    { version: 1, recipes: ["index.json"] },
    { version: 1, recipes: ["receita.json", "receita.json"] },
  ];
  await Promise.all(
    invalid.map(async (manifest) => {
      const fetcher: typeof fetch = async () => Response.json(manifest);
      await assert.rejects(() =>
        new RemoteRecipeSource(indexUrl, fetcher).load(),
      );
    }),
  );
  assert.throws(() => new RemoteRecipeSource("https://example.com/index.json"));
});

test("falhas do GitHub são propagadas sem substituir receitas por mocks", async () => {
  const fetcher: typeof fetch = async () => new Response(null, { status: 404 });
  await assert.rejects(
    () => new RemoteRecipeSource(indexUrl, fetcher).load(),
    /HTTP 404/,
  );
});
