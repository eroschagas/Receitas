"use client";
import { Button } from "@/components/ui/Button";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section>
      <h1>Não conseguimos abrir o caderno.</h1>
      <p>
        Houve um problema ao carregar as receitas. Tente novamente em instantes.
      </p>
      <Button onClick={reset}>Tentar novamente</Button>
    </section>
  );
}
