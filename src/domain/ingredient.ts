import { z } from "zod";
import { IngredientUnit } from "./IngredientUnit";

export const ingredientSchema = z.object({
  id: z
    .number()
    .int()
    .positive()
    .describe(
      "ID obrigatório, único dentro da receita inteira, incluindo base e todos os sabores. Use 1, 2, 3... primeiro na base, depois em cada sabor na ordem de flavors, sem lacunas. Etapas referenciam o ID, nunca a posição ou o nome.",
    ),
  name: z.string().trim().min(2),
  quantity: z
    .number()
    .positive()
    .nullable()
    .describe(
      "Quantidade numérica original; null para a gosto, quanto baste ou até cobrir. Não estimar.",
    ),
  unit: z
    .string()
    .trim()
    .min(1)
    .nullable()
    .describe(
      "Unidade, como g, kg ou ml; null para itens contados pelo nome, como ovos.",
    ),
  note: z.string().trim().min(1).optional(),
  recipeSlug: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .optional()
    .describe(
      "Slug de outra receita já cadastrada, quando o ingrediente for um preparo dela.",
    ),
});
export type IngredientData = z.infer<typeof ingredientSchema>;
export type IngredientInput =
  IngredientData | Omit<IngredientData, "id"> | string;
const numberFormat = new Intl.NumberFormat("pt-BR", {
  maximumSignificantDigits: 6,
});

export class Ingredient {
  readonly data: IngredientData;
  constructor(input: IngredientInput, fallbackId = 1) {
    this.data =
      typeof input === "string"
        ? { id: fallbackId, name: input, quantity: null, unit: null }
        : ingredientSchema.parse({
            ...input,
            id: "id" in input ? input.id : fallbackId,
          });
  }
  quantityText(factor = 1) {
    const { quantity, unit } = this.data;
    if (quantity === null) return "";
    const amount = quantity * factor;
    const unitText = unit ? new IngredientUnit(unit).format(amount) : "";
    return `${numberFormat.format(amount)}${unitText ? ` ${unitText}` : ""}`;
  }
  nameText(factor = 1) {
    const { name, quantity, unit } = this.data;
    return quantity !== null && unit === null && /^kanis?(?:\s|$)/i.test(name)
      ? new IngredientUnit(name).format(quantity * factor)
      : name;
  }
  format(factor = 1) {
    const { quantity, unit, note } = this.data;
    const amount =
      quantity === null
        ? ""
        : `${this.quantityText(factor)}${unit ? " de" : ""} `;
    return `${amount}${this.nameText(factor)}${note ? ` (${note})` : ""}`;
  }
}

export class IngredientScaling {
  readonly ingredients: Ingredient[];
  constructor(
    inputs: IngredientInput[],
    readonly factor = 1,
  ) {
    this.ingredients = inputs.map(
      (input, index) => new Ingredient(input, index + 1),
    );
    if (
      new Set(this.ingredients.map((item) => item.data.id)).size !==
      this.ingredients.length
    )
      throw new Error("IDs dos ingredientes precisam ser únicos.");
    if (
      !Number.isFinite(factor) ||
      factor <= 0 ||
      this.ingredients.some(
        ({ data }) =>
          data.quantity !== null &&
          (!Number.isFinite(data.quantity * factor) ||
            data.quantity * factor <= 0),
      )
    )
      throw new Error(
        "A proporção precisa produzir quantidades positivas e finitas.",
      );
  }
  factorFor(ingredientId: number, quantity: number) {
    const original = this.ingredients.find(
      (item) => item.data.id === ingredientId,
    )?.data.quantity;
    if (original == null || !Number.isFinite(quantity) || quantity <= 0)
      throw new Error(
        "Selecione um ingrediente com quantidade e informe um valor maior que zero.",
      );
    const factor = quantity / original;
    new IngredientScaling(
      this.ingredients.map((ingredient) => ingredient.data),
      factor,
    );
    return factor;
  }
}
