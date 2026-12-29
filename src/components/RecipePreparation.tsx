"use client";

import { useState } from "react";
import type { IngredientData } from "@/domain/ingredient";
import {
  RecipeInstructions,
  type RecipeStep,
} from "@/domain/RecipeInstructions";
import { RecipeIngredients } from "./RecipeIngredients";
import { RecipeMethod } from "./RecipeMethod";
import styles from "./RecipePreparation.module.scss";

export const RecipePreparation = ({
  ingredients,
  steps,
  linkedRecipes,
}: {
  ingredients: IngredientData[];
  steps: RecipeStep[];
  linkedRecipes: Record<string, string>;
}) => {
  const [factor, setFactor] = useState(1);
  const renderedSteps = new RecipeInstructions(ingredients).renderSteps(
    steps,
    factor,
  );
  return (
    <div className={styles.preparation}>
      <RecipeIngredients
        ingredients={ingredients}
        linkedRecipes={linkedRecipes}
        factor={factor}
        onFactorChange={setFactor}
      />
      <RecipeMethod steps={renderedSteps} />
    </div>
  );
};
