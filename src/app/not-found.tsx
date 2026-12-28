import Link from "next/link";
export default function NotFound() {
  return (
    <section>
      <p className="eyebrow">404 · RECEITA NÃO ENCONTRADA</p>
      <h1>Esse prato ainda não está no caderno.</h1>
      <p>
        Explore as receitas disponíveis e encontre outra coisa gostosa para
        fazer.
      </p>
      <Link className="button" href="/receitas">
        Explorar receitas ↗
      </Link>
    </section>
  );
}
