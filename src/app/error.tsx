"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section>
      <h1>Não conseguimos abrir o caderno.</h1>
      <p>
        Houve um problema ao carregar as receitas. Tente novamente em instantes.
      </p>
      <button className="button" onClick={reset}>
        Tentar novamente
      </button>
    </section>
  );
}
