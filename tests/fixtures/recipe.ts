// Dados sintéticos usados apenas nos testes unitários; não são importados pelo site.
export const recipeFixture = {
  slug: "receita-de-teste",
  title: "Receita de teste",
  description:
    "Conteúdo sintético para validar o contrato de receitas nos testes.",
  category: "Almoço e jantar",
  image: "https://example.com/test-fixture.jpg",
  imageAlt: "Imagem sintética de teste",
  prepMinutes: 10,
  cookMinutes: 20,
  servings: 2,
  difficulty: "Fácil",
  ingredients: ["100 g de ingrediente de teste"],
  steps: [
    {
      title: "Etapa de teste",
      text: "Instrução sintética para validar o contrato.",
    },
  ],
  tags: ["almoço"],
};
