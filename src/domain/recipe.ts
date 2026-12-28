import { z } from "zod";
import {
  httpsUrlSchema,
  recipeImagesSchema,
  RecipePhotos,
} from "./recipe-images";

const authorSchema = z.union([
  z.string().trim().min(2),
  z.object({
    type: z.enum(["Person", "Organization"]),
    name: z.string().trim().min(2),
    url: httpsUrlSchema.optional(),
  }),
]);

export const recipeSchema = z
  .object({
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    title: z.string().min(5),
    description: z.string().min(30),
    category: z.enum([
      "Almoço e jantar",
      "Café da manhã",
      "Sobremesas",
      "Lanches",
    ]),
    image: httpsUrlSchema.optional(),
    images: recipeImagesSchema
      .describe(
        "Três recortes reais da foto enviada: square 1:1, standard 4:3 e wide 16:9. Cada imagem deve ter ao menos 50.000 pixels e URL pública distinta. Não inventar URLs ou dimensões.",
      )
      .optional(),
    imageAlt: z
      .string()
      .min(5)
      .describe(
        "Descrição objetiva da foto do prato pronto; sem excesso de palavras-chave.",
      ),
    prepMinutes: z.number().int().nonnegative(),
    cookMinutes: z.number().int().nonnegative(),
    restMinutes: z
      .number()
      .int()
      .nonnegative()
      .default(0)
      .describe(
        "Tempo adicional de descanso, refrigeração ou espera, incluído no total.",
      ),
    servings: z.number().int().positive(),
    yieldText: z.string().trim().min(2).optional(),
    cuisine: z
      .string()
      .trim()
      .min(2)
      .describe("Culinária, somente quando conhecida e aplicável.")
      .optional(),
    difficulty: z.enum(["Fácil", "Média", "Avançada"]),
    ingredients: z.array(z.string().min(2)).min(1),
    steps: z
      .array(z.object({ title: z.string().min(2), text: z.string().min(10) }))
      .min(1),
    tips: z.array(z.string()).default([]),
    tags: z.array(z.string()).default([]),
    author: authorSchema
      .describe(
        "Autoria real da redação da receita; não confundir com a fonte original nem inventar.",
      )
      .optional(),
    source: z
      .object({ name: z.string().trim().min(2), url: httpsUrlSchema })
      .optional(),
    datePublished: z.iso
      .date()
      .describe(
        "Data real da publicação, YYYY-MM-DD; não preencher automaticamente com a data atual.",
      )
      .optional(),
    dateModified: z.iso
      .date()
      .describe(
        "Data real de alteração do conteúdo, igual ou posterior à publicação.",
      )
      .optional(),
  })
  .superRefine((recipe, context) => {
    if (!recipe.image && !recipe.images)
      context.addIssue({
        code: "custom",
        path: ["images"],
        message: "Informe uma foto do prato pronto (image ou images).",
      });
    if (recipe.prepMinutes + recipe.cookMinutes + recipe.restMinutes === 0)
      context.addIssue({
        code: "custom",
        path: ["prepMinutes"],
        message: "O tempo total precisa ser maior que zero.",
      });
    if (
      recipe.datePublished &&
      recipe.dateModified &&
      recipe.dateModified < recipe.datePublished
    )
      context.addIssue({
        code: "custom",
        path: ["dateModified"],
        message: "A atualização não pode ser anterior à publicação.",
      });
  });
export type RecipeData = z.infer<typeof recipeSchema>;
export class Recipe {
  readonly data: RecipeData;
  readonly photos: RecipePhotos;
  constructor(input: unknown) {
    this.data = recipeSchema.parse(input);
    this.photos = new RecipePhotos(this.data.image, this.data.images);
  }
  get totalMinutes() {
    return (
      this.data.prepMinutes + this.data.cookMinutes + this.data.restMinutes
    );
  }
  get author() {
    const author = this.data.author;
    return typeof author === "string"
      ? { type: "Person" as const, name: author, url: undefined }
      : author;
  }

  get keywords() {
    const excluded = [this.data.category, this.data.cuisine]
      .filter(Boolean)
      .map((value) => value!.toLocaleLowerCase("pt-BR"));
    return [
      ...new Set(
        this.data.tags
          .map((tag) => tag.trim())
          .filter(
            (tag) => tag && !excluded.includes(tag.toLocaleLowerCase("pt-BR")),
          ),
      ),
    ];
  }
  get href() {
    return `/receitas/${this.data.slug}`;
  }
  matches(query: string) {
    const normalize = (value: string) =>
      value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
    return normalize(
      [
        this.data.title,
        this.data.description,
        ...this.data.tags,
        ...this.data.ingredients,
      ].join(" "),
    ).includes(normalize(query.trim()));
  }
}
