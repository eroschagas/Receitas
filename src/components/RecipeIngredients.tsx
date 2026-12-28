"use client";
import { useState } from "react";
import styles from "./RecipeIngredients.module.scss";
export const RecipeIngredients = ({
  ingredients,
}: {
  ingredients: string[];
}) => {
  const [checked, setChecked] = useState<number[]>([]);
  return (
    <section className={styles.ingredients}>
      <h2>Ingredientes</h2>
      <p>Marque o que já separou.</p>
      <ul>
        {ingredients.map((ingredient, index) => (
          <li key={index}>
            <label
              className={
                checked.includes(index)
                  ? styles["ingredients__item--checked"]
                  : ""
              }
            >
              <input
                type="checkbox"
                checked={checked.includes(index)}
                onChange={() =>
                  setChecked((previous) =>
                    previous.includes(index)
                      ? previous.filter((item) => item !== index)
                      : [...previous, index],
                  )
                }
              />
              <span>{ingredient}</span>
            </label>
          </li>
        ))}
      </ul>
    </section>
  );
};
