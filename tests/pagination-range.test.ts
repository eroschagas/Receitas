import { test } from "node:test";
import assert from "node:assert/strict";
import { PaginationRange } from "../src/domain/PaginationRange";

test("paginação mostra todas as páginas quando o conjunto é pequeno", () => {
  assert.deepEqual(
    new PaginationRange(1, 1).items.map((item) => item.page),
    [1],
  );
  assert.deepEqual(
    new PaginationRange(3, 6).items.map((item) => item.page),
    [1, 2, 3, 4, 5, 6],
  );
});

test("mantém primeira, última e vizinhas da atual com reticências", () => {
  assert.deepEqual(
    new PaginationRange(50, 100).items.map((item) => item.page),
    [1, null, 49, 50, 51, null, 100],
  );
  assert.deepEqual(
    new PaginationRange(1, 100).items.map((item) => item.page),
    [1, 2, 3, 4, 5, null, 100],
  );
  assert.deepEqual(
    new PaginationRange(100, 100).items.map((item) => item.page),
    [1, null, 96, 97, 98, 99, 100],
  );
});

test("não duplica chaves ou omite a página atual ao percorrer o conjunto", () => {
  Array.from({ length: 100 }, (_, index) => index + 1).forEach((page) => {
    const items = new PaginationRange(page, 100).items;
    assert.equal(new Set(items.map((item) => item.key)).size, items.length);
    assert(items.some((item) => item.page === page));
    assert.equal(items[0].page, 1);
    assert.equal(items.at(-1)?.page, 100);
    assert(items.length <= 7);
  });
});
