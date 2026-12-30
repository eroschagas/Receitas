import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { RecipeProgress } from "@/domain/RecipeProgress";
import { RecipeFlavorSelection } from "@/domain/RecipeFlavorSelection";
import { getRecipe, getRecipes } from "@/lib/recipes";
import { pageMetadata, recipeJsonLd } from "@/lib/seo";
import { RecipeIntro } from "@/components/RecipeIntro";
import { RecipeFlavorPreparation } from "@/components/RecipeFlavorPreparation";
import { JsonLd } from "@/components/JsonLd";
import { siteUrl, absoluteUrl } from "@/lib/config";
import styles from "./page.module.scss";
type Props = { params: Promise<{ slug: string }> };
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: Props) {
  const recipe = await getRecipe((await params).slug);
  if (!recipe) notFound();
  return pageMetadata(
    recipe.data.title,
    recipe.data.description,
    recipe.href,
    recipe.photos.select("wide"),
    recipe.data.imageAlt,
  );
}
export default async function RecipePage({ params }: Props) {
  const recipe = await getRecipe((await params).slug);
  if (!recipe) notFound();
  const recipes = await getRecipes();
  const cookieStore = await cookies();
  const selection = RecipeFlavorSelection.fromCookie(
    recipe.data,
    cookieStore.get(RecipeFlavorSelection.cookieName(recipe.data.slug))?.value,
  );
  const initialFlavorId = selection.flavor?.id;
  const initialProgress = Object.fromEntries(
    (recipe.data.flavors ?? [{ id: "" }]).map(({ id }) => {
      const selection = recipe.selectFlavor(id);
      return [
        id,
        RecipeProgress.fromCookie(
          recipe.data.slug,
          selection.ingredients,
          cookieStore.get(
            RecipeProgress.cookieName(recipe.data.slug, id || undefined),
          )?.value,
        ).data,
      ];
    }),
  );
  const progress = new RecipeProgress(
    recipe.data.slug,
    selection.ingredients,
    initialProgress[initialFlavorId ?? ""],
  );
  const linkedRecipes = Object.fromEntries(
    recipes
      .filter((item) => item.data.slug !== recipe.data.slug)
      .map((item) => [item.data.slug, item.data.title]),
  );
  return (
    <>
      <RecipeIntro recipe={recipe} />
      <div
        id="preparo-da-receita"
        className={styles.recipe__preparation}
        tabIndex={-1}
      >
        <RecipeFlavorPreparation
          key={`preparation-${recipe.data.slug}`}
          recipe={recipe.data}
          linkedRecipes={linkedRecipes}
          initialProgress={initialProgress}
          initialFlavorId={initialFlavorId}
          structuredData={recipeJsonLd(
            recipe,
            absoluteUrl,
            progress.factor,
            initialFlavorId,
          )}
        />
      </div>
      {siteUrl && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "Início",
                item: absoluteUrl("/"),
              },
              {
                "@type": "ListItem",
                position: 2,
                name: "Receitas",
                item: absoluteUrl("/receitas"),
              },
              {
                "@type": "ListItem",
                position: 3,
                name: recipe.data.title,
                item: absoluteUrl(recipe.href),
              },
            ],
          }}
        />
      )}
    </>
  );
}
