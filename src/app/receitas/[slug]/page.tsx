import { notFound } from "next/navigation";
import { getRecipe } from "@/lib/recipes";
import { pageMetadata, recipeJsonLd } from "@/lib/seo";
import { RecipeIntro } from "@/components/RecipeIntro";
import { RecipeIngredients } from "@/components/RecipeIngredients";
import { RecipeMethod } from "@/components/RecipeMethod";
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
  return (
    <>
      <RecipeIntro recipe={recipe} />
      <div className={styles.recipe__preparation}>
        <RecipeTips key={recipe.data.slug} tips={recipe.data.tips} />
        <div className={styles.recipe__content}>
          <RecipeIngredients ingredients={recipe.data.ingredients} />
          <RecipeMethod steps={recipe.data.steps} />
        </div>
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
