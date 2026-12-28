import { ButtonLink } from "@/components/ui/Button";
export default function NotFound() {
  return (
    <section>
      <p className="eyebrow">404 · RECEITA NÃO ENCONTRADA</p>
      <h1>Esse prato ainda não está no caderno.</h1>
      <p>
        Explore as receitas disponíveis e encontre outra coisa gostosa para
        fazer.
      </p>
      <ButtonLink href="/receitas">Explorar receitas ↗</ButtonLink>
    </section>
  );
}
