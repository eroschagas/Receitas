"use client";
import Link from "next/link";
import { Ingredient, type IngredientData } from "@/domain/ingredient";
import { IngredientScaler } from "./IngredientScaler";
import { RecipeIngredientActions } from "./RecipeIngredientActions";
import type { RecipeProgressData } from "@/domain/RecipeProgress";
import styles from "./RecipeIngredients.module.scss";
export const RecipeIngredients = ({
  ingredients,
  linkedRecipes = {},
  factor,
  progress,
  onCheckedChange,
  onClearChecked,
  onReferenceChange,
  onQuantityChange,
  groups,
}: {
  ingredients: IngredientData[];
  linkedRecipes?: Record<string, string>;
  factor: number;
  progress: RecipeProgressData;
  onCheckedChange: (id: number, checked: boolean) => void;
  onClearChecked: () => void;
  onReferenceChange: (id: number | null) => void;
  onQuantityChange: (quantity: number) => void;
  groups?: { name: string; ingredients: IngredientData[] }[];
}) => {
  return (
    <section className={styles.ingredients}>
      <div className={styles.ingredients__header}>
        <h2>Ingredientes</h2>
        <RecipeIngredientActions
          ingredients={ingredients}
          factor={factor}
          hasChecked={!!progress.checkedIds.length}
          onClearChecked={onClearChecked}
        />
      </div>
      <IngredientScaler
        ingredients={ingredients}
        selected={progress.referenceIngredientId}
        quantity={progress.quantity}
        onReferenceChange={onReferenceChange}
        onQuantityChange={onQuantityChange}
      />
      {(groups ?? [{ name: "", ingredients }]).map((group) => (
        <div className={styles.ingredients__group} key={group.name}>
          {group.name && <h3>{group.name}</h3>}
          <ul>
            {group.ingredients.map((ingredient) => (
              <li key={ingredient.id}>
                <label
                  className={
                    progress.checkedIds.includes(ingredient.id)
                      ? styles["ingredients__item--checked"]
                      : ""
                  }
                >
                  <input
                    type="checkbox"
                    checked={progress.checkedIds.includes(ingredient.id)}
                    onChange={(event) =>
                      onCheckedChange(ingredient.id, event.target.checked)
                    }
                  />
                  <span>{new Ingredient(ingredient).format(factor)}</span>
                </label>
                {ingredient.recipeSlug &&
                  linkedRecipes[ingredient.recipeSlug] && (
                    <Link
                      className={styles.ingredients__recipe}
                      href={`/receitas/${ingredient.recipeSlug}`}
                    >
                      Ver receita: {linkedRecipes[ingredient.recipeSlug]}
                    </Link>
                  )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
};
