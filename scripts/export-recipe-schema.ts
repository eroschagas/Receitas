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
  schema.allOf = [
    {
      if: { required: ["flavors"] },
      then: { required: ["flavorStepIndex"] },
      else: { not: { required: ["flavorStepIndex"] } },
    },
  ];
  schema.$comment =
    "O Zod também valida: IDs dos ingredientes são 1..N globalmente, primeiro ingredients da base, depois ingredients de cada sabor na ordem de flavors, sem duplicação. IDs textuais de flavors são únicos. A base só referencia seus ingredientes; cada sabor pode referenciar a base e os próprios ingredientes, nunca outro sabor. {{quantity:ID}} exige quantity numérica e já inclui número e unidade. flavorStepIndex indica a inserção dos passos do sabor entre 0 e steps.length. O primeiro sabor é o padrão. Não escrever quantidades fixas nas etapas; tempos, temperaturas e divisões operacionais continuam literais. Essas regras entre campos não são todas expressáveis em JSON Schema: leia INGREDIENT_GUIDE.md e FLAVOR_GUIDE.md e valide com o Zod do site antes de publicar.";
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
