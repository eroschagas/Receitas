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
  selected,
  quantity,
  onReferenceChange,
  onQuantityChange,
}: {
  ingredients: IngredientData[];
  selected: number | null;
  quantity: number | null;
  onReferenceChange: (id: number | null) => void;
  onQuantityChange: (quantity: number) => void;
}) => {
  const id = useId();
  const options = ingredients.filter(
    (ingredient) => ingredient.quantity !== null,
  );
  const [draft, setDraft] = useState<{
    selected: number;
    quantity: number | null;
    value: string;
    error: string;
  } | null>(null);
  const activeDraft =
    draft?.selected === selected && draft?.quantity === quantity ? draft : null;
  const amount =
    activeDraft?.value ?? (quantity === null ? "" : String(quantity));
  const error = activeDraft?.error ?? "";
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
          setDraft(null);
          onReferenceChange(
            event.target.value ? Number(event.target.value) : null,
          );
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
            enterKeyHint="done"
            step="any"
            min="0"
            value={amount}
            aria-invalid={!!error}
            aria-describedby={error ? `${id}-error` : undefined}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                event.currentTarget.blur();
              }
            }}
            onChange={(event) => {
              const value = event.target.value;
              const nextQuantity = event.target.valueAsNumber;
              try {
                new IngredientScaling(ingredients).factorFor(
                  selected,
                  nextQuantity,
                );
                onQuantityChange(nextQuantity);
                setDraft({
                  selected,
                  quantity: nextQuantity,
                  value,
                  error: "",
                });
              } catch {
                setDraft({
                  selected,
                  quantity,
                  value,
                  error: "Informe uma quantidade válida maior que zero.",
                });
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
              onReferenceChange(null);
              setDraft(null);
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
