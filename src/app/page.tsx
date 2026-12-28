import { getRecipes } from "@/lib/recipes";
import { pageMetadata } from "@/lib/seo";
import { HomeHero } from "@/components/HomeHero";
import { RecipeCatalog } from "@/components/RecipeCatalog";
import { KitchenNote } from "@/components/KitchenNote";
import { JsonLd } from "@/components/JsonLd";
import { absoluteUrl, siteUrl, siteName } from "@/lib/config";
export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const recipes = await getRecipes();
  return pageMetadata(
    "Receitas para o dia a dia",
    "Receitas descomplicadas, ingredientes de verdade e o gostinho de comida feita em casa. Encontre seu próximo prato favorito.",
    "/",
    recipes[0]?.photos.select("wide"),
    recipes[0]?.data.imageAlt,
  );
}
export default async function Home() {
  const recipes = await getRecipes();
  return (
    <>
      {recipes[0] && <HomeHero recipe={recipes[0]} />}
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
    </>
  );
}
