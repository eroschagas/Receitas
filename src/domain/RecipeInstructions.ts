import { Ingredient, type IngredientData } from "./ingredient";

export interface RecipeStep {
  title: string;
  text: string;
}

export class RecipeInstructions {
  constructor(private readonly ingredients: IngredientData[]) {}

  validate(text: string, allowLiteralQuantities = false): string[] {
    const errors: string[] = [];
    const literal = text.replace(
      /\{\{quantity:([1-9]\d*)\}\}/g,
      (_, id: string) => {
        const ingredient = this.ingredients.find(
          (item) => item.id === Number(id),
        );
        if (!ingredient)
          errors.push(`Ingrediente ${id} não existe nesta receita.`);
        else if (ingredient.quantity === null)
          errors.push(
            `Ingrediente ${id} tem quantity null e não pode fornecer uma quantidade.`,
          );
        return "";
      },
    );
    if (/[{}]/.test(literal))
      errors.push(
        "Referência inválida. Use exatamente {{quantity:ID}}, com ID inteiro positivo, sem espaços nem zeros à esquerda.",
      );
    if (
      /\{\{quantity:[1-9]\d*\}\}\s*(?:kg|mg|g|ml|cl|dl|l|pitadas?|colher(?:es)?)\b/i.test(
        text,
      )
    )
      errors.push(
        "O token já inclui a unidade. Não repita a unidade depois de {{quantity:ID}}.",
      );
    if (
      !allowLiteralQuantities &&
      /\b\d+(?:[.,/]\d+)?\s*(?:kg|mg|g|ml|cl|dl|l|pitadas?|colher(?:es)?|xícaras?|unidades?)\b/i.test(
        literal,
      )
    )
      errors.push(
        "Quantidades de ingredientes em massa ou volume devem usar {{quantity:ID}}, sem valores fixos nas etapas.",
      );
    if (!allowLiteralQuantities) {
      this.ingredients.forEach((ingredient) => {
        const firstWord = ingredient.name.trim().split(/[\s,]+/)[0];
        const stem = firstWord.endsWith("s")
          ? firstWord.slice(0, -1)
          : firstWord;
        if (stem.length < 3) return;
        const escaped = stem.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const count =
          "(?:\\d+(?:[.,/]\\d+)?|um|uma|dois|duas|três|quatro|cinco|seis|sete|oito|nove|dez)";
        if (new RegExp(`\\b${count}\\s+${escaped}s?\\b`, "iu").test(literal))
          errors.push(
            `A quantidade de ${ingredient.name} deve usar {{quantity:${ingredient.id}}}, sem número fixo.`,
          );
      });
    }
    return errors;
  }

  render(text: string, factor = 1): string {
    const errors = this.validate(text, true);
    if (errors.length) throw new Error(errors.join(" "));
    return text.replace(
      /\{\{quantity:([1-9]\d*)\}\}(\s+kanis?\b)?/gi,
      (_, id: string, followingName = "") => {
        const data = this.ingredients.find((item) => item.id === Number(id))!;
        const ingredient = new Ingredient(data);
        const suffix =
          followingName &&
          data.unit === null &&
          /^kanis?(?:\s|$)/i.test(data.name)
            ? followingName.replace(
                /kanis?/i,
                ingredient.nameText(factor).split(/\s+/, 1)[0],
              )
            : followingName;
        return ingredient.quantityText(factor) + suffix;
      },
    );
  }

  renderSteps(steps: RecipeStep[], factor = 1): RecipeStep[] {
    return steps.map((step) => ({
      title: this.render(step.title, factor),
      text: this.render(step.text, factor),
    }));
  }
}
