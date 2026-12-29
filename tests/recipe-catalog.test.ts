import { test } from "node:test";
import assert from "node:assert/strict";
import { RecipeCatalogSelection } from "../src/domain/RecipeCatalogSelection";

const items = Array.from({ length: 23 }, (_, index) => ({
  slug: `recipe-${23 - index}`,
  category: index < 12 ? "Preparo" : "Doces",
}));

test("a vitrine limita as últimas receitas a quatro por seleção", () => {
  assert.deepEqual(
    new RecipeCatalogSelection(items, "", 4).visible.map((item) => item.slug),
    ["recipe-23", "recipe-22", "recipe-21", "recipe-20"],
  );
  const sweets = new RecipeCatalogSelection(items, "Doces", 4);
  assert.equal(sweets.visible.length, 4);
  assert.equal(sweets.visible[0].slug, "recipe-11");
});

test("o catálogo pagina nove receitas sem repetir ou omitir itens", () => {
  const pages = [1, 2, 3].map(
    (page) => new RecipeCatalogSelection(items, "", 9, page),
  );
  assert.deepEqual(
    pages.map((page) => page.visible.length),
    [9, 9, 5],
  );
  assert.deepEqual(
    pages.flatMap((page) => page.visible),
    items,
  );
  assert.equal(pages[0].totalPages, 3);
});

test("a paginação considera a categoria e limita páginas fora da faixa", () => {
  const second = new RecipeCatalogSelection(items, "Preparo", 9, 2);
  assert.equal(second.totalPages, 2);
  assert.equal(second.visible.length, 3);
  assert(second.visible.every((item) => item.category === "Preparo"));
  assert.equal(new RecipeCatalogSelection(items, "Preparo", 9, 999).page, 2);
  assert.equal(new RecipeCatalogSelection(items, "Preparo", 9, -1).page, 1);
  assert.equal(
    new RecipeCatalogSelection(items, "Lanches", 9).visible.length,
    0,
  );
});
