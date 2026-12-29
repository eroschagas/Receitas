"use client";
import { useState } from "react";
import Link from "next/link";
import { Ingredient, type IngredientData } from "@/domain/ingredient";
import { IngredientScaler } from "./IngredientScaler";
import styles from "./RecipeIngredients.module.scss";
export const RecipeIngredients = ({
  ingredients,
  linkedRecipes = {},
  factor,
  onFactorChange,
}: {
  ingredients: IngredientData[];
  linkedRecipes?: Record<string, string>;
  factor: number;
  onFactorChange: (factor: number) => void;
}) => {
  const [checked, setChecked] = useState<number[]>([]);
  return (
    <section className={styles.ingredients}>
      <h2>Ingredientes</h2>
      <IngredientScaler
        ingredients={ingredients}
        factor={factor}
        onChange={onFactorChange}
      />
      <ul>
        {ingredients.map((ingredient) => (
          <li key={ingredient.id}>
            <label
              className={
                checked.includes(ingredient.id)
                  ? styles["ingredients__item--checked"]
                  : ""
              }
            >
              <input
                type="checkbox"
                checked={checked.includes(ingredient.id)}
                onChange={() =>
                  setChecked((previous) =>
                    previous.includes(ingredient.id)
                      ? previous.filter((item) => item !== ingredient.id)
                      : [...previous, ingredient.id],
                  )
                }
              />
              <span>{new Ingredient(ingredient).format(factor)}</span>
            </label>
            {ingredient.recipeSlug && linkedRecipes[ingredient.recipeSlug] && (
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
    </section>
  );
};
