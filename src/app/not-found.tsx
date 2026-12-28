import { ButtonLink } from "@/components/ui/Button";
import { FeedbackState } from "@/components/ui/FeedbackState";
export default function NotFound() {
  return (
    <FeedbackState
      eyebrow="404"
      title="Receita não encontrada."
      description="O endereço informado não corresponde a uma receita cadastrada."
    >
      <ButtonLink href="/receitas">Ver receitas</ButtonLink>
    </FeedbackState>
  );
}
