"use client";

import { useEffect, useState } from "react";
import type { RecipeData } from "@/domain/recipe";
import { RecipeFlavorSelection } from "@/domain/RecipeFlavorSelection";
import type { RecipeProgressData } from "@/domain/RecipeProgress";
import { RecipeFlavorCookie } from "@/services/RecipeFlavorCookie";
import type { recipeJsonLd } from "@/lib/seo";
import { Tabs } from "./ui/Tabs";
import { RecipePreparation } from "./RecipePreparation";
import styles from "./RecipeFlavorPreparation.module.scss";

export const RecipeFlavorPreparation = ({
  recipe,
  initialProgress,
  linkedRecipes,
  structuredData,
  initialFlavorId,
}: {
  recipe: RecipeData;
  initialProgress: Record<string, RecipeProgressData>;
  linkedRecipes: Record<string, string>;
  structuredData: ReturnType<typeof recipeJsonLd>;
  initialFlavorId?: string;
}) => {
  const [flavorId, setFlavorId] = useState(initialFlavorId);
  const selection = new RecipeFlavorSelection(recipe, flavorId);
  const selectedId = selection.flavor?.id;
  const tabsId = `${recipe.slug}-flavors`;
  const panelId = `${tabsId}-panel`;

  useEffect(() => {
    // Atualiza RSC previamente carregado sem alterar a seleção da primeira renderização SSR.
    const restored = RecipeFlavorSelection.fromCookie(
      recipe,
      new RecipeFlavorCookie(recipe.slug).read(),
    );
    setFlavorId(restored.flavor?.id);
  }, [recipe]);

  const changeFlavor = (id: string) => {
    const next = new RecipeFlavorSelection(recipe, id);
    new RecipeFlavorCookie(recipe.slug).save(next);
    setFlavorId(next.flavor?.id);
  };

  return (
    <div className={styles.flavors}>
      {recipe.flavors && selectedId && (
        <section
          className={styles.flavors__selector}
          aria-label="Escolher sabor"
        >
          <h2>Sabores</h2>
          <Tabs
            id={tabsId}
            label="Sabores da receita"
            options={recipe.flavors}
            value={selectedId}
            panelId={panelId}
            onChange={changeFlavor}
          />
        </section>
      )}
      <div
        className={styles.flavors__panel}
        id={selectedId ? panelId : undefined}
        role={selectedId ? "tabpanel" : undefined}
        aria-labelledby={selectedId ? `${tabsId}-${selectedId}` : undefined}
        tabIndex={selectedId ? 0 : undefined}
      >
        <RecipePreparation
          key={selectedId ?? "base"}
          ingredients={selection.ingredients}
          ingredientGroups={selection.ingredientGroups}
          steps={selection.steps}
          tips={selection.tips}
          flavorId={selectedId}
          recipeSlug={recipe.slug}
          linkedRecipes={linkedRecipes}
          initialProgress={initialProgress[selectedId ?? ""]}
          structuredData={structuredData}
        />
      </div>
    </div>
  );
};
