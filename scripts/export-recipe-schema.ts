import { writeFile } from "node:fs/promises";
import { z } from "zod";
import { recipeSchema } from "../src/domain/recipe";

const exportSchema = async () => {
  const schema = z.toJSONSchema(recipeSchema, {
    target: "draft-2020-12",
    io: "input",
  });
  // As verificações customizadas do Zod não são todas expressáveis em JSON Schema.
  // Expresse também aqui a exigência de pelo menos uma das duas formas de foto.
  schema.anyOf = [{ required: ["images"] }, { required: ["image"] }];
  await writeFile(
    "schemas/recipe.schema.json",
    `${JSON.stringify(schema, null, 2)}\n`,
    "utf8",
  );
};

exportSchema().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
