import { z } from "zod";
import { IngredientScaling, type IngredientData } from "./ingredient";

const progressSchema = z.object({
  version: z.literal(1),
  recipeSlug: z.string(),
  revision: z.string(),
  checkedIds: z.array(z.number().int().positive()),
  referenceIngredientId: z.number().int().positive().nullable(),
  quantity: z.number().positive().nullable(),
  tipsExpanded: z.boolean().default(true),
});

export type RecipeProgressData = z.infer<typeof progressSchema>;

export class RecipeProgress {
  readonly data: RecipeProgressData;
  readonly factor: number;

  constructor(
    readonly recipeSlug: string,
    private readonly ingredients: IngredientData[],
    input?: unknown,
  ) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(recipeSlug))
      throw new Error("Slug de receita inválido.");
    // Identificador de revisão, sem finalidade de segurança: IDs renumerados não reutilizam marcações antigas.
    const revision = JSON.stringify(ingredients)
      .split("")
      .reduce(
        (hash, char) => Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0,
        2166136261,
      )
      .toString(36);
    const empty: RecipeProgressData = {
      version: 1,
      recipeSlug,
      revision,
      checkedIds: [],
      referenceIngredientId: null,
      quantity: null,
      tipsExpanded: true,
    };
    const parsed = progressSchema.safeParse(input);
    let factor = 1;
    if (
      !parsed.success ||
      parsed.data.recipeSlug !== recipeSlug ||
      parsed.data.revision !== revision
    ) {
      this.data = {
        ...empty,
        tipsExpanded:
          parsed.success && parsed.data.recipeSlug === recipeSlug
            ? parsed.data.tipsExpanded
            : true,
      };
    } else {
      const stored = parsed.data;
      const ids = new Set(ingredients.map((ingredient) => ingredient.id));
      this.data = {
        ...stored,
        checkedIds: [...new Set(stored.checkedIds)]
          .filter((id) => ids.has(id))
          .sort((a, b) => a - b),
      };
      try {
        if (stored.referenceIngredientId === null || stored.quantity === null)
          throw new Error("Sem referência.");
        factor = new IngredientScaling(ingredients).factorFor(
          stored.referenceIngredientId,
          stored.quantity,
        );
      } catch {
        this.data = {
          ...this.data,
          referenceIngredientId: null,
          quantity: null,
        };
      }
    }
    this.factor = factor;
  }

  static cookieName(recipeSlug: string, flavorId?: string) {
    return `recipe_progress_${recipeSlug}${flavorId ? `_${flavorId}` : ""}`;
  }

  static fromCookie(
    recipeSlug: string,
    ingredients: IngredientData[],
    value?: string,
  ) {
    let input: unknown;
    if (value && value.length <= 4096) {
      try {
        input = JSON.parse(value);
      } catch {
        try {
          input = JSON.parse(decodeURIComponent(value));
        } catch {
          /* Cookie inválido: estado original. */
        }
      }
    }
    return new RecipeProgress(recipeSlug, ingredients, input);
  }

  withChecked(id: number, checked: boolean) {
    const checkedIds = checked
      ? [...this.data.checkedIds, id]
      : this.data.checkedIds.filter((item) => item !== id);
    return new RecipeProgress(this.recipeSlug, this.ingredients, {
      ...this.data,
      checkedIds,
    });
  }

  withReference(id: number | null) {
    const ingredient = this.ingredients.find(
      (item) => item.id === id && item.quantity !== null,
    );
    return new RecipeProgress(this.recipeSlug, this.ingredients, {
      ...this.data,
      referenceIngredientId: ingredient?.id ?? null,
      quantity: ingredient ? ingredient.quantity! * this.factor : null,
    });
  }

  clearChecked() {
    return new RecipeProgress(this.recipeSlug, this.ingredients, {
      ...this.data,
      checkedIds: [],
    });
  }

  withQuantity(quantity: number) {
    if (this.data.referenceIngredientId === null) return this;
    new IngredientScaling(this.ingredients).factorFor(
      this.data.referenceIngredientId,
      quantity,
    );
    return new RecipeProgress(this.recipeSlug, this.ingredients, {
      ...this.data,
      quantity,
    });
  }

  serialize() {
    return encodeURIComponent(JSON.stringify(this.data));
  }

  withTipsExpanded(tipsExpanded: boolean) {
    return new RecipeProgress(this.recipeSlug, this.ingredients, {
      ...this.data,
      tipsExpanded,
    });
  }

  get isEmpty() {
    return (
      !this.data.checkedIds.length &&
      this.data.referenceIngredientId === null &&
      this.data.tipsExpanded
    );
  }
}
