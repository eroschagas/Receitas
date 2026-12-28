import { test } from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { RecipePhotoProcessor } from "../src/services/RecipePhotoProcessor";
import { photoFormats } from "../src/domain/recipe-images";

test("converte uma imagem sintética nos três recortes WebP exatos e remove metadados", async () => {
  const input = await sharp({
    create: { width: 1800, height: 1400, channels: 3, background: "#a54f32" },
  })
    .jpeg()
    .toBuffer();
  const photos = await new RecipePhotoProcessor().prepare(input);
  assert.equal(photos.length, 3);
  await Promise.all(
    photos.map(async (photo) => {
      const expected = photoFormats[photo.format];
      const metadata = await sharp(photo.content).metadata();
      assert.equal(metadata.format, "webp");
      assert.equal(photo.width, expected.width);
      assert.equal(photo.height, expected.height);
      assert.equal(metadata.width, photo.width);
      assert.equal(metadata.height, photo.height);
      assert.equal(metadata.exif, undefined);
    }),
  );
});

test("preserva proporções sem ampliar uma fonte menor", async () => {
  const input = await sharp({
    create: { width: 800, height: 600, channels: 3, background: "#aaa" },
  })
    .png()
    .toBuffer();
  const photos = await new RecipePhotoProcessor().prepare(input);
  photos.forEach((photo) => {
    assert.ok(photo.width <= 800);
    assert.ok(photo.height <= 600);
    const ratio = photoFormats[photo.format];
    assert.equal(
      photo.width * ratio.denominator,
      photo.height * ratio.numerator,
    );
  });
});

test("corrige orientação EXIF antes de calcular os recortes", async () => {
  const input = await sharp({
    create: { width: 1800, height: 1000, channels: 3, background: "#aaa" },
  })
    .withMetadata({ orientation: 6 })
    .jpeg()
    .toBuffer();
  const photos = await new RecipePhotoProcessor().prepare(input);
  const wide = photos.find((photo) => photo.format === "wide")!;
  assert.ok(wide.width <= 1000);
  assert.equal(wide.width * 9, wide.height * 16);
});

test("recusa fotos pequenas demais e arquivos que não são imagens", async () => {
  const input = await sharp({
    create: { width: 100, height: 100, channels: 3, background: "#aaa" },
  })
    .png()
    .toBuffer();
  await assert.rejects(
    () => new RecipePhotoProcessor().prepare(input),
    /pequena demais/,
  );
  await assert.rejects(() =>
    new RecipePhotoProcessor().prepare(Buffer.from("texto")),
  );
});
