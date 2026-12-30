"use client";

import { useEffect, useRef, useState } from "react";
import {
  RecipeProgress,
  type RecipeProgressData,
} from "@/domain/RecipeProgress";
import { RecipeProgressCookie } from "@/services/RecipeProgressCookie";
import type { IngredientData } from "@/domain/ingredient";
import {
  RecipeInstructions,
  type RecipeStep,
} from "@/domain/RecipeInstructions";
import { RecipeIngredients } from "./RecipeIngredients";
import { RecipeMethod } from "./RecipeMethod";
import { RecipeTips } from "./RecipeTips";
import { RecipePreparationStructuredData } from "./RecipePreparationStructuredData";
import type { recipeJsonLd } from "@/lib/seo";
import styles from "./RecipePreparation.module.scss";

export const RecipePreparation = ({
  ingredients,
  steps,
  linkedRecipes,
  recipeSlug,
  initialProgress,
  tips,
  flavorId,
  ingredientGroups,
  structuredData,
}: {
  ingredients: IngredientData[];
  steps: RecipeStep[];
  linkedRecipes: Record<string, string>;
  recipeSlug: string;
  initialProgress: RecipeProgressData;
  tips: string[];
  flavorId?: string;
  ingredientGroups?: { name: string; ingredients: IngredientData[] }[];
  structuredData: ReturnType<typeof recipeJsonLd>;
}) => {
  const [progress, setProgress] = useState(initialProgress);
  const progressRef = useRef(initialProgress);
  const current = new RecipeProgress(recipeSlug, ingredients, progress);

  useEffect(() => {
    // Uma navegação com RSC previamente carregado pode ter props antigas; a primeira renderização continua usando o SSR.
    const restored = RecipeProgress.fromCookie(
      recipeSlug,
      ingredients,
      new RecipeProgressCookie(recipeSlug, flavorId).read(),
    );
    progressRef.current = restored.data;
    setProgress((previous) =>
      JSON.stringify(previous) === JSON.stringify(restored.data)
        ? previous
        : restored.data,
    );
  }, [recipeSlug, ingredients, flavorId]);

  const updateProgress = (
    update: (current: RecipeProgress) => RecipeProgress,
  ) => {
    const next = update(
      new RecipeProgress(recipeSlug, ingredients, progressRef.current),
    );
    progressRef.current = next.data;
    setProgress(next.data);
    new RecipeProgressCookie(recipeSlug, flavorId).save(next);
  };
  const renderedSteps = new RecipeInstructions(ingredients).renderSteps(
    steps,
    current.factor,
  );
  return (
    <>
      <RecipeTips
        tips={tips}
        expanded={current.data.tipsExpanded}
        onExpandedChange={(expanded) =>
          updateProgress((state) => state.withTipsExpanded(expanded))
        }
      />
      <div className={styles.preparation}>
        <RecipeIngredients
          ingredients={ingredients}
          groups={ingredientGroups}
          linkedRecipes={linkedRecipes}
          factor={current.factor}
          progress={current.data}
          onCheckedChange={(id, checked) =>
            updateProgress((state) => state.withChecked(id, checked))
          }
          onClearChecked={() => updateProgress((state) => state.clearChecked())}
          onReferenceChange={(id) =>
            updateProgress((state) => state.withReference(id))
          }
          onQuantityChange={(quantity) =>
            updateProgress((state) => state.withQuantity(quantity))
          }
        />
        <RecipeMethod steps={renderedSteps} />
      </div>
      <RecipePreparationStructuredData
        data={structuredData}
        ingredients={ingredients}
        steps={renderedSteps}
        factor={current.factor}
      />
    </>
  );
};
