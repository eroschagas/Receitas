"use client";

import { Button } from "./ui/Button";
import { Icon } from "./ui/Icon";

export const RecipeJumpToMethod = () => {
  const scrollToMethod = () => {
    const method = document.getElementById("modo-de-preparo");
    if (!method) return;
    method.focus({ preventScroll: true });
    method.scrollIntoView({ block: "start" });
  };

  return (
    <Button onClick={scrollToMethod}>
      Ir para o preparo <Icon name="arrowDown" size={17} />
    </Button>
  );
};
