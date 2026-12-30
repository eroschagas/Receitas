const unitForms = [
  ["kani", "kanis"],
  ["folha", "folhas"],
  ["lata", "latas"],
  ["colher", "colheres"],
  ["xícara", "xícaras"],
  ["pitada", "pitadas"],
  ["unidade", "unidades"],
  ["dente", "dentes"],
  ["ramo", "ramos"],
  ["fatia", "fatias"],
  ["pacote", "pacotes"],
  ["sachê", "sachês"],
  ["pote", "potes"],
  ["copo", "copos"],
  ["porção", "porções"],
  ["tablete", "tabletes"],
  ["pedaço", "pedaços"],
  ["maço", "maços"],
  ["talo", "talos"],
  ["gota", "gotas"],
  ["litro", "litros"],
  ["mililitro", "mililitros"],
  ["grama", "gramas"],
  ["quilograma", "quilogramas"],
  ["quilo", "quilos"],
] as const;

export class IngredientUnit {
  constructor(private readonly unit: string) {}

  format(quantity: number) {
    const [word] = this.unit.split(/\s+/, 1);
    const normalized = word.toLocaleLowerCase("pt-BR");
    const forms = unitForms.find(
      ([singular, plural]) => normalized === singular || normalized === plural,
    );
    if (!forms) return this.unit;

    const form = quantity > 1 ? forms[1] : forms[0];
    const inflected =
      word === word.toLocaleUpperCase("pt-BR")
        ? form.toLocaleUpperCase("pt-BR")
        : word[0] === word[0].toLocaleUpperCase("pt-BR")
          ? form[0].toLocaleUpperCase("pt-BR") + form.slice(1)
          : form;

    return inflected + this.unit.slice(word.length);
  }
}
