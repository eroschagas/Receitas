"use client";

import { Button } from "./ui/Button";
import { Icon } from "./ui/Icon";

export const RecipeJumpToMethod = () => {
  const scrollToMethod = () => {
    const preparation = document.getElementById("preparo-da-receita");
    if (!preparation) return;
    preparation.focus({ preventScroll: true });
    preparation.scrollIntoView({ block: "start" });
  };

  return (
    <Button onClick={scrollToMethod}>
      Ir para o preparo <Icon name="arrowDown" size={17} />
    </Button>
  );
};
