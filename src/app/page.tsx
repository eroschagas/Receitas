import { getRecipes, getLatestRecipe } from "@/lib/recipes";
import { pageMetadata } from "@/lib/seo";
import { HomeHero } from "@/components/HomeHero";
import { RecipeCatalog } from "@/components/RecipeCatalog";
import { KitchenNote } from "@/components/KitchenNote";
import { JsonLd } from "@/components/JsonLd";
import { absoluteUrl, siteUrl, siteName } from "@/lib/config";
import styles from "./page.module.scss";
export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const latestRecipe = await getLatestRecipe();
  return pageMetadata(
    "Receitas para o dia a dia",
    "Consulte receitas com ingredientes, quantidades, tempos e instruções de preparo. Busque por nome ou ingrediente.",
    "/",
    latestRecipe?.photos.select("wide"),
    latestRecipe?.data.imageAlt,
  );
}
export default async function Home() {
  const recipes = await getRecipes();
  const latestRecipe = await getLatestRecipe();
  return (
    <div className={styles.home}>
      {latestRecipe && <HomeHero recipe={latestRecipe} />}
      <RecipeCatalog recipes={recipes} home />
      <KitchenNote />
      {siteUrl && (
        <>
          <JsonLd
            data={{
              "@context": "https://schema.org",
              "@type": "WebSite",
              "@id": absoluteUrl("/#website"),
              name: siteName,
              url: absoluteUrl("/"),
              inLanguage: "pt-BR",
              image: {
                "@type": "ImageObject",
                url: absoluteUrl("/brand/eros-receitaria.svg"),
                width: 276,
                height: 64,
              },
            }}
          />
          <JsonLd
            data={{
              "@context": "https://schema.org",
              "@type": "ItemList",
              itemListElement: recipes.map((recipe, index) => ({
                "@type": "ListItem",
                position: index + 1,
                url: absoluteUrl(recipe.href),
              })),
            }}
          />
        </>
      )}
    </div>
  );
}
