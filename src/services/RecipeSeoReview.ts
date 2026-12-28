import type { Recipe } from "../domain/recipe";

export class RecipeSeoReview {
  review(recipe: Recipe): string[] {
    return [
      ...(!recipe.photos.hasVariants
        ? ["P1: fornecer os recortes reais 1:1, 4:3 e 16:9 com dimensões."]
        : []),
      ...(recipe.photos.all.some(
        (photo) => photo.width !== undefined && photo.width < 1200,
      )
        ? [
            "P1: preferir fotos com largura de 1200px ou mais; não ampliar artificialmente.",
          ]
        : []),
      ...(!recipe.author
        ? ["P2: informar autoria real, quando conhecida."]
        : []),
      ...(!recipe.data.datePublished
        ? ["P2: informar a data real de publicação, quando conhecida."]
        : []),
      ...(!recipe.data.cuisine
        ? ["P2: informar a culinária, quando aplicável."]
        : []),
    ];
  }
}
