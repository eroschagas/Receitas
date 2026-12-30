import { z } from "zod";
import { recipeCategories } from "./recipe-categories";
import { Ingredient, ingredientSchema } from "./ingredient";
import { RecipeInstructions } from "./RecipeInstructions";
import {
  RecipeFlavorSelection,
  recipeFlavorSchema,
  recipeStepSchema,
} from "./RecipeFlavorSelection";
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

const createRecipeSchema = (allowLegacyQuantities = false) =>
  z
    .object({
      slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
      title: z.string().min(5),
      description: z.string().min(30),
      category: z.enum(recipeCategories),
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
      ingredients: z
        .array(ingredientSchema)
        .min(1)
        .describe(
          "Ingredientes da base compartilhada, com IDs 1..N. Continue a sequência em flavors, na ordem dos sabores, sem repetir IDs em toda a receita. Não usar strings.",
        ),
      steps: z.array(recipeStepSchema).min(1),
      flavors: z
        .array(recipeFlavorSchema)
        .min(1)
        .max(20)
        .describe(
          "Sabores opcionais, com IDs textuais únicos. O primeiro é o padrão quando não há seleção válida salva no cookie. Cada sabor contém somente seus ingredientes, etapas e dicas; não duplicar a base. IDs dos ingredientes continuam a sequência global da receita, incluindo os sabores anteriores.",
        )
        .optional(),
      flavorStepIndex: z
        .number()
        .int()
        .nonnegative()
        .describe(
          "Obrigatório quando há flavors. Posição de inserção das etapas do sabor na lista base: 0 antes da primeira, 1 após a primeira; no máximo steps.length. A base não pode citar ingredientes específicos de sabores.",
        )
        .optional(),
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
      const groups = [
        { ingredients: recipe.ingredients, path: ["ingredients"] },
        ...(recipe.flavors ?? []).map((flavor, index) => ({
          ingredients: flavor.ingredients,
          path: ["flavors", index, "ingredients"],
        })),
      ];
      const entries = groups.flatMap((group) =>
        group.ingredients.map((ingredient, index) => ({
          ingredient,
          path: [...group.path, index, "id"],
        })),
      );
      entries.forEach(({ ingredient, path }, index) => {
        if (ingredient.id !== index + 1)
          context.addIssue({
            code: "custom",
            path,
            message:
              "IDs devem começar em 1 e seguir a ordem da lista, sem repetições nem lacunas.",
          });
      });
      const validateSteps = (
        ingredients: typeof recipe.ingredients,
        steps: typeof recipe.steps,
        path: (string | number)[],
      ) => {
        const instructions = new RecipeInstructions(ingredients);
        steps.forEach((step, index) => {
          (["title", "text"] as const).forEach((field) => {
            instructions
              .validate(step[field], allowLegacyQuantities)
              .forEach((message) =>
                context.addIssue({
                  code: "custom",
                  path: [...path, index, field],
                  message,
                }),
              );
          });
        });
      };
      validateSteps(recipe.ingredients, recipe.steps, ["steps"]);
      const flavorIds = new Set<string>();
      recipe.flavors?.forEach((flavor, index) => {
        if (flavorIds.has(flavor.id))
          context.addIssue({
            code: "custom",
            path: ["flavors", index, "id"],
            message: "Cada sabor deve ter um ID textual único na receita.",
          });
        flavorIds.add(flavor.id);
        validateSteps(
          [...recipe.ingredients, ...flavor.ingredients],
          flavor.steps,
          ["flavors", index, "steps"],
        );
      });
      if (
        (recipe.flavors &&
          (recipe.flavorStepIndex === undefined ||
            recipe.flavorStepIndex > recipe.steps.length)) ||
        (!recipe.flavors && recipe.flavorStepIndex !== undefined)
      )
        context.addIssue({
          code: "custom",
          path: ["flavorStepIndex"],
          message:
            "Use flavorStepIndex apenas com flavors, entre 0 e o tamanho de steps.",
        });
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
export const recipeSchema = createRecipeSchema();
const legacyRecipeSchema = createRecipeSchema(true);
export type RecipeData = z.infer<typeof recipeSchema>;
export class Recipe {
  readonly data: RecipeData;
  readonly photos: RecipePhotos;
  get ingredients() {
    return this.selectFlavor().ingredients;
  }
  selectFlavor(flavorId?: string) {
    return new RecipeFlavorSelection(this.data, flavorId);
  }
  constructor(input: unknown) {
    const normalized = Recipe.normalizeLegacyInput(input);
    this.data = (
      normalized === input ? recipeSchema : legacyRecipeSchema
    ).parse(normalized);
    this.photos = new RecipePhotos(this.data.image, this.data.images);
  }
  private static normalizeLegacyInput(input: unknown): unknown {
    if (
      !input ||
      typeof input !== "object" ||
      "flavors" in input ||
      !("ingredients" in input) ||
      !Array.isArray(input.ingredients)
    )
      return input;
    const hasIds = input.ingredients.some(
      (item) => item && typeof item === "object" && "id" in item,
    );
    const hasReferences =
      "steps" in input &&
      Array.isArray(input.steps) &&
      input.steps.some(
        (step) =>
          step &&
          typeof step === "object" &&
          [step.title, step.text].some(
            (text) => typeof text === "string" && text.includes("{{"),
          ),
      );
    if (hasIds || hasReferences) return input;
    return {
      ...input,
      ingredients: input.ingredients.map((item, index) => {
        if (typeof item === "string")
          return { id: index + 1, name: item, quantity: null, unit: null };
        return item && typeof item === "object"
          ? { ...item, id: index + 1 }
          : item;
      }),
    };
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
        ...(this.data.flavors ?? []).map((flavor) => flavor.name),
        ...[
          ...this.data.ingredients,
          ...(this.data.flavors ?? []).flatMap((flavor) => flavor.ingredients),
        ].map((ingredient) => new Ingredient(ingredient).format()),
      ].join(" "),
    ).includes(normalize(query.trim()));
  }
}
