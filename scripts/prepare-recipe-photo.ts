import { readFile, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { RecipePhotoProcessor } from "../src/services/RecipePhotoProcessor";
import {
  httpsUrlSchema,
  recipeImagesSchema,
} from "../src/domain/recipe-images";

const preparePhoto = async () => {
  const [input, slugInput, baseInput, output = "output/recipe-photos"] =
    process.argv.slice(2);
  if (!input || !slugInput || !baseInput)
    throw new Error(
      "Uso: npm run photo:prepare -- <foto> <slug> <URL HTTPS da pasta de imagens> [pasta de saída]",
    );
  const slug = z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .parse(slugInput);
  const base = new URL(httpsUrlSchema.parse(baseInput));
  if (
    !base.pathname.endsWith("/") ||
    base.search ||
    base.hash ||
    base.username ||
    base.password
  )
    throw new Error(
      "A URL pública da pasta deve terminar em / e não conter credenciais, query ou fragmento.",
    );
  const photos = await new RecipePhotoProcessor().prepare(
    await readFile(input),
  );
  const directory = path.resolve(output, slug);
  // A pasta deve ser nova para não sobrescrever uma foto ou um lote já aprovado.
  await mkdir(path.dirname(directory), { recursive: true });
  await mkdir(directory);
  const entries = await Promise.all(
    photos.map(async (photo) => {
      const filename = `${slug}-${photo.format}.webp`;
      await writeFile(path.join(directory, filename), photo.content, {
        flag: "wx",
      });
      if (photo.width < 1200)
        console.warn(
          `Aviso: ${filename} tem ${photo.width}px de largura; prefira um original maior para atingir 1200px.`,
        );
      return [
        photo.format,
        {
          url: new URL(`${slug}/${filename}`, base).href,
          width: photo.width,
          height: photo.height,
        },
      ] as const;
    }),
  );
  const images = recipeImagesSchema.parse(Object.fromEntries(entries));
  await writeFile(
    path.join(directory, "images.json"),
    `${JSON.stringify({ images }, null, 2)}\n`,
    { encoding: "utf8", flag: "wx" },
  );
  console.log(
    `Fotos e trecho JSON preparados em ${directory}. Revise o enquadramento e publique os arquivos nas URLs indicadas antes de usar o JSON da receita.`,
  );
};

preparePhoto().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
