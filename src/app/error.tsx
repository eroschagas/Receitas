"use client";
import { Button } from "@/components/ui/Button";
import { FeedbackState } from "@/components/ui/FeedbackState";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <FeedbackState
      title="Não foi possível carregar as receitas."
      description="Tente novamente em instantes."
    >
      <Button onClick={reset}>Tentar novamente</Button>
    </FeedbackState>
  );
}
