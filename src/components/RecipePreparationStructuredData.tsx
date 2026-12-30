import { Ingredient, type IngredientData } from "@/domain/ingredient";
import type { RecipeStep } from "@/domain/RecipeInstructions";
import type { recipeJsonLd } from "@/lib/seo";
import { JsonLd } from "./JsonLd";

export const RecipePreparationStructuredData = ({
  data,
  ingredients,
  steps,
  factor,
}: {
  data: ReturnType<typeof recipeJsonLd>;
  ingredients: IngredientData[];
  steps: RecipeStep[];
  factor: number;
}) => (
  <JsonLd
    data={{
      ...data,
      recipeIngredient: ingredients.map((ingredient) =>
        new Ingredient(ingredient).format(factor),
      ),
      recipeInstructions: steps.map((step, index) => ({
        "@type": "HowToStep",
        name: step.title,
        text: step.text,
        ...(data.url ? { url: `${data.url}#passo-${index + 1}` } : {}),
      })),
    }}
  />
);
