import { getRecipes } from "@/lib/recipes";
import { pageMetadata } from "@/lib/seo";
import { RecipeCatalog, categories } from "@/components/RecipeCatalog";
import { JsonLd } from "@/components/JsonLd";
import { absoluteUrl, siteUrl } from "@/lib/config";
type Props = { searchParams: Promise<{ q?: string; categoria?: string }> };
export const dynamic = "force-dynamic";
export async function generateMetadata({ searchParams }: Props) {
  const { q, categoria } = await searchParams;
  const recipes = await getRecipes();
  const metadata = pageMetadata(
    categoria && categories.includes(categoria)
      ? `Receitas de ${categoria.toLowerCase()}`
      : "Todas as receitas",
    "Explore receitas com ingredientes, tempo de preparo e instruções passo a passo para cozinhar em casa.",
    categoria && categories.includes(categoria)
      ? `/receitas?${new URLSearchParams({ categoria })}`
      : "/receitas",
    recipes[0]?.photos.select("wide"),
    recipes[0]?.data.imageAlt,
  );
  if (q || (categoria && !categories.includes(categoria)))
    metadata.robots = { index: false, follow: true };
  return metadata;
}
export default async function RecipesPage({ searchParams }: Props) {
  const { q = "", categoria = "" } = await searchParams;
  const recipes = await getRecipes();
  const filtered = recipes.filter(
    (recipe) =>
      (!categoria || recipe.data.category === categoria) && recipe.matches(q),
  );
  return (
    <>
      <RecipeCatalog recipes={recipes} query={q} category={categoria} />
      {siteUrl && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "ItemList",
            itemListElement: filtered.map((recipe, index) => ({
              "@type": "ListItem",
              position: index + 1,
              url: absoluteUrl(recipe.href),
            })),
          }}
        />
      )}
    </>
  );
}
