import { getRecipes, getFeaturedRecipe } from "@/lib/recipes";
import { pageMetadata } from "@/lib/seo";
import { HomeHero } from "@/components/HomeHero";
import { RecipeCatalog } from "@/components/RecipeCatalog";
import { KitchenNote } from "@/components/KitchenNote";
import { JsonLd } from "@/components/JsonLd";
import { absoluteUrl, siteUrl, siteName } from "@/lib/config";
import styles from "./page.module.scss";
export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const featuredRecipe = await getFeaturedRecipe();
  return pageMetadata(
    "Receitas para o dia a dia",
    "Consulte receitas com ingredientes, quantidades, tempos e instruções de preparo. Busque por nome ou ingrediente.",
    "/",
    featuredRecipe?.photos.select("wide"),
    featuredRecipe?.data.imageAlt,
  );
}
export default async function Home() {
  const recipes = await getRecipes();
  const featuredRecipe = await getFeaturedRecipe();
  return (
    <div className={styles.home}>
      {featuredRecipe && <HomeHero recipe={featuredRecipe} />}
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
        </>
      )}
    </div>
  );
}
