import type { Metadata } from "next";
import { absoluteUrl, isIndexable, siteName } from "./config";
import type { Recipe } from "@/domain/recipe";
import type { RecipePhoto } from "@/domain/recipe-images";
import { Ingredient } from "@/domain/ingredient";
import { RecipeInstructions } from "@/domain/RecipeInstructions";
export const pageMetadata = (
  title: string,
  description: string,
  path: string,
  image?: RecipePhoto,
  imageAlt = title,
): Metadata => ({
  title: { absolute: `${title} | ${siteName}` },
  description,
  alternates: { canonical: absoluteUrl(path) },
  robots: {
    index: isIndexable,
    follow: isIndexable,
    "max-image-preview": "large",
  },
  openGraph: {
    title,
    description,
    url: absoluteUrl(path),
    siteName,
    locale: "pt_BR",
    type: "website",
    ...(image ? { images: [{ ...image, alt: imageAlt }] } : {}),
  },
  twitter: {
    card: image ? "summary_large_image" : "summary",
    title,
    description,
    ...(image ? { images: [{ ...image, alt: imageAlt }] } : {}),
  },
});
export const recipeJsonLd = (
  recipe: Recipe,
  resolveUrl = absoluteUrl,
  factor = 1,
  flavorId?: string,
) => {
  const data = recipe.data;
  const selection = recipe.selectFlavor(flavorId);
  const url = resolveUrl(recipe.href);
  return {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: data.title,
    description: data.description,
    ...(url
      ? {
          "@id": `${url}#recipe`,
          url,
          mainEntityOfPage: { "@type": "WebPage", "@id": url },
        }
      : {}),
    image: recipe.photos.all.map((photo) => ({
      "@type": "ImageObject",
      url: photo.url,
      contentUrl: photo.url,
      ...(photo.width ? { width: photo.width, height: photo.height } : {}),
      caption: data.imageAlt,
    })),
    inLanguage: "pt-BR",
    ...(recipe.author
      ? {
          author: {
            "@type": recipe.author.type,
            name: recipe.author.name,
            ...(recipe.author.url ? { url: recipe.author.url } : {}),
          },
        }
      : {}),
    datePublished: data.datePublished,
    dateModified: data.dateModified,
    prepTime: `PT${data.prepMinutes}M`,
    cookTime: `PT${data.cookMinutes}M`,
    totalTime: `PT${recipe.totalMinutes}M`,
    recipeYield: data.yieldText
      ? [String(data.servings), data.yieldText]
      : String(data.servings),
    recipeCategory: data.category,
    ...(data.cuisine ? { recipeCuisine: data.cuisine } : {}),
    ...(recipe.keywords.length ? { keywords: recipe.keywords.join(", ") } : {}),
    ...(data.source
      ? {
          isBasedOn: {
            "@type": "CreativeWork",
            name: data.source.name,
            url: data.source.url,
          },
        }
      : {}),
    recipeIngredient: selection.ingredients.map((ingredient) =>
      new Ingredient(ingredient).format(factor),
    ),
    recipeInstructions: new RecipeInstructions(selection.ingredients)
      .renderSteps(selection.steps, factor)
      .map((step, index) => ({
        "@type": "HowToStep",
        name: step.title,
        text: step.text,
        url: resolveUrl(`${recipe.href}#passo-${index + 1}`),
      })),
  };
};
