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
  schema.$comment =
    "O Zod do site também valida regras entre campos: ingredients[].id precisa ser exatamente 1..N na ordem da lista; todo {{quantity:ID}} em steps[].title ou steps[].text deve apontar para um ingrediente da mesma receita com quantity não null. O token já inclui número e unidade. Não escrever quantidades fixas de ingredientes nas etapas. Tempos, temperaturas e dimensões continuam literais. Essas referências entre campos não são expressáveis integralmente em JSON Schema padrão; confira INGREDIENT_GUIDE.md e execute a validação Zod antes de publicar.";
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
