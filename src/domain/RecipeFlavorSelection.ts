import { z } from "zod";
import { ingredientSchema } from "./ingredient";

export const recipeStepSchema = z
  .object({ title: z.string().min(2), text: z.string().min(10) })
  .describe(
    "Quantidades de ingredientes usam {{quantity:ID}}, que inclui número e unidade. O ingrediente deve existir na base ou no próprio sabor e ter quantity numérica. Ingredientes null são descritos sem token. Tempos, temperaturas e divisões operacionais continuam literais. Não repetir a unidade após o token.",
  );

export const recipeFlavorSchema = z.object({
  id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  name: z.string().trim().min(2),
  ingredients: z.array(ingredientSchema).min(1),
  steps: z.array(recipeStepSchema).min(1),
  tips: z.array(z.string()).default([]),
});

export type RecipeFlavorData = z.infer<typeof recipeFlavorSchema>;

interface RecipeFlavorSource {
  ingredients: z.infer<typeof ingredientSchema>[];
  steps: z.infer<typeof recipeStepSchema>[];
  tips: string[];
  flavors?: RecipeFlavorData[];
  flavorStepIndex?: number;
}

export class RecipeFlavorSelection {
  readonly flavor: RecipeFlavorData | undefined;

  constructor(
    private readonly source: RecipeFlavorSource,
    flavorId?: string,
  ) {
    this.flavor =
      source.flavors?.find((flavor) => flavor.id === flavorId) ??
      source.flavors?.[0];
  }

  static cookieName(recipeSlug: string) {
    return `recipe_flavor_${recipeSlug}`;
  }

  static fromCookie(source: RecipeFlavorSource, value?: string) {
    let flavorId: string | undefined;
    if (value && value.length <= 4096) {
      try {
        flavorId = decodeURIComponent(value);
      } catch {
        // Seleção inválida: mantém o primeiro sabor disponível.
      }
    }
    return new RecipeFlavorSelection(source, flavorId);
  }

  serialize() {
    return encodeURIComponent(this.flavor?.id ?? "");
  }

  get ingredients() {
    return [...this.source.ingredients, ...(this.flavor?.ingredients ?? [])];
  }

  get ingredientGroups() {
    return this.flavor
      ? [
          { name: "Base", ingredients: this.source.ingredients },
          {
            name: `Sabor: ${this.flavor.name}`,
            ingredients: this.flavor.ingredients,
          },
        ]
      : [{ name: "", ingredients: this.source.ingredients }];
  }

  get steps() {
    const index = this.source.flavorStepIndex ?? this.source.steps.length;
    return [
      ...this.source.steps.slice(0, index),
      ...(this.flavor?.steps ?? []),
      ...this.source.steps.slice(index),
    ];
  }

  get tips() {
    return [...this.source.tips, ...(this.flavor?.tips ?? [])];
  }
}
