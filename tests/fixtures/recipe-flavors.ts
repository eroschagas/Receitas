import { recipeFixture } from "./recipe";

export const recipeFlavorsFixture = {
  ...recipeFixture,
  ingredients: [{ id: 1, name: "arroz", quantity: 500, unit: "g" }],
  steps: [
    { title: "Prepare a base", text: "Separe {{quantity:1}} de arroz cozido." },
    { title: "Monte a base", text: "Recheie e modele o arroz com cuidado." },
  ],
  flavorStepIndex: 1,
  flavors: [
    {
      id: "atum",
      name: "Atum",
      ingredients: [
        { id: 2, name: "atum", quantity: 1, unit: "lata" },
        { id: 3, name: "maionese", quantity: 20, unit: "g" },
      ],
      steps: [
        {
          title: "Prepare o atum",
          text: "Misture {{quantity:2}} de atum e {{quantity:3}} de maionese.",
        },
      ],
      tips: ["Escorra o atum antes de misturar."],
    },
    {
      id: "kani",
      name: "Kani",
      ingredients: [
        { id: 4, name: "kanis", quantity: 5, unit: null },
        { id: 5, name: "maionese", quantity: 20, unit: "g" },
        {
          id: 6,
          name: "sriracha",
          quantity: null,
          unit: null,
          note: "a gosto",
        },
      ],
      steps: [
        {
          title: "Prepare o kani",
          text: "Desfie {{quantity:4}} kanis e corte em quatro partes. Misture com {{quantity:5}} de maionese e sriracha a gosto.",
        },
      ],
      tips: [],
    },
  ],
};
