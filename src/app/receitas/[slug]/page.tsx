import { notFound } from "next/navigation";
import { getRecipe, getRecipes } from "@/lib/recipes";
import { pageMetadata, recipeJsonLd } from "@/lib/seo";
import { RecipeIntro } from "@/components/RecipeIntro";
import { RecipePreparation } from "@/components/RecipePreparation";
import { RecipeTips } from "@/components/RecipeTips";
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
        <RecipeTips key={`tips-${recipe.data.slug}`} tips={recipe.data.tips} />
        <RecipePreparation
          key={`preparation-${recipe.data.slug}`}
          ingredients={recipe.ingredients}
          linkedRecipes={linkedRecipes}
          steps={recipe.data.steps}
        />
      </div>
      <JsonLd data={recipeJsonLd(recipe)} />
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
