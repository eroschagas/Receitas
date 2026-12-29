"use client";

import { useState } from "react";
import { Ingredient, type IngredientData } from "@/domain/ingredient";
import { ClipboardService } from "@/services/ClipboardService";
import { Button } from "./ui/Button";
import { Icon } from "./ui/Icon";
import styles from "./RecipeIngredientActions.module.scss";

export const RecipeIngredientActions = ({
  ingredients,
  factor,
  hasChecked,
  onClearChecked,
}: {
  ingredients: IngredientData[];
  factor: number;
  hasChecked: boolean;
  onClearChecked: () => void;
}) => {
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">(
    "idle",
  );
  const copyIngredients = async () => {
    try {
      const text = ingredients
        .map((ingredient) => new Ingredient(ingredient).format(factor))
        .join("\n");
      await new ClipboardService().writeText(text);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("error");
    }
  };
  const message =
    copyStatus === "copied"
      ? "Ingredientes copiados."
      : copyStatus === "error"
        ? "Não foi possível copiar. Tente novamente."
        : "";

  return (
    <div className={styles.actions}>
      <Button
        variant="secondary"
        size="compact"
        shape="circle"
        iconOnly
        aria-label="Copiar ingredientes"
        title={message || "Copiar ingredientes"}
        onClick={copyIngredients}
      >
        <Icon
          name={
            copyStatus === "copied"
              ? "check"
              : copyStatus === "error"
                ? "close"
                : "copy"
          }
          size={18}
        />
      </Button>
      <Button
        variant="secondary"
        size="compact"
        shape="circle"
        iconOnly
        aria-label="Limpar marcações dos ingredientes"
        title="Limpar marcações dos ingredientes"
        disabled={!hasChecked}
        onClick={onClearChecked}
      >
        <Icon name="eraser" size={18} />
      </Button>
      <span role="status" className="sr-only">
        {message}
      </span>
    </div>
  );
};
