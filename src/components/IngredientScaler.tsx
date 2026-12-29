"use client";

import { useId, useState } from "react";
import type { IngredientData } from "@/domain/ingredient";
import { IngredientScaling } from "@/domain/ingredient";
import { TextField } from "./ui/TextField";
import { Button } from "./ui/Button";
import { Select } from "./ui/Select";
import styles from "./IngredientScaler.module.scss";

export const IngredientScaler = ({
  ingredients,
  factor,
  onChange,
}: {
  ingredients: IngredientData[];
  factor: number;
  onChange: (factor: number) => void;
}) => {
  const id = useId();
  const options = ingredients.filter(
    (ingredient) => ingredient.quantity !== null,
  );
  const [selected, setSelected] = useState<number | null>(null);
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  if (!options.length) return null;
  const selectedIngredient = ingredients.find(
    (ingredient) => ingredient.id === selected,
  );
  const unit = selectedIngredient?.unit;

  return (
    <div className={styles.scaler}>
      <Select
        id={`${id}-ingredient`}
        label="Ingrediente de referência"
        value={selected ?? ""}
        onChange={(event) => {
          if (!event.target.value) {
            setSelected(null);
            setAmount("");
            setError("");
            onChange(1);
            return;
          }
          const ingredientId = Number(event.target.value);
          setSelected(ingredientId);
          setAmount(
            String(
              ingredients.find((ingredient) => ingredient.id === ingredientId)!
                .quantity! * factor,
            ),
          );
          setError("");
        }}
      >
        <option value="">Selecione um ingrediente</option>
        {options.map((ingredient) => (
          <option key={ingredient.id} value={ingredient.id}>
            {ingredient.name}
            {ingredient.note ? ` (${ingredient.note})` : ""}
            {ingredient.unit ? ` — ${ingredient.unit}` : ""}
          </option>
        ))}
      </Select>
      {selected !== null && (
        <>
          <TextField
            id={`${id}-amount`}
            label={`Quantidade${unit ? ` (${unit})` : ""}`}
            type="number"
            inputMode="decimal"
            step="any"
            min="0"
            value={amount}
            aria-invalid={!!error}
            aria-describedby={error ? `${id}-error` : undefined}
            onChange={(event) => {
              setAmount(event.target.value);
              try {
                onChange(
                  new IngredientScaling(ingredients).factorFor(
                    selected,
                    event.target.valueAsNumber,
                  ),
                );
                setError("");
              } catch {
                setError("Informe uma quantidade válida maior que zero.");
              }
            }}
          />
          {error && (
            <p id={`${id}-error`} role="alert">
              {error}
            </p>
          )}
          <Button
            variant="secondary"
            size="small"
            onClick={() => {
              onChange(1);
              setSelected(null);
              setAmount("");
              setError("");
            }}
          >
            Restaurar quantidades
          </Button>
          <p>
            As unidades são mantidas. Ingredientes “a gosto” ou “até cobrir” não
            mudam. Tempos e utensílios precisam de ajuste manual.
          </p>
        </>
      )}
    </div>
  );
};
