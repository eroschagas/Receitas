import { getRecipes } from "@/lib/recipes";
import { pageMetadata } from "@/lib/seo";
import { RecipeCatalog } from "@/components/RecipeCatalog";
import { recipeCategories } from "@/domain/recipe-categories";
import { RecipeCatalogSelection } from "@/domain/RecipeCatalogSelection";
type Props = {
  searchParams: Promise<{ q?: string; categoria?: string; pagina?: string }>;
};
const categories: readonly string[] = recipeCategories;
export const dynamic = "force-dynamic";
export async function generateMetadata({ searchParams }: Props) {
  const { q, categoria, pagina } = await searchParams;
  const recipes = await getRecipes();
  const page = new RecipeCatalogSelection(
    recipes
      .filter((recipe) => recipe.matches(q || ""))
      .map((recipe) => ({ category: recipe.data.category })),
    categoria || "",
    9,
    Number.parseInt(pagina || "1", 10) || 1,
  ).page;
  const params = new URLSearchParams();
  if (categoria && categories.includes(categoria))
    params.set("categoria", categoria);
  if (page > 1) params.set("pagina", String(page));
  const metadata = pageMetadata(
    (categoria && categories.includes(categoria)
      ? `Receitas de ${categoria.toLowerCase()}`
      : "Todas as receitas") + (page > 1 ? ` — Página ${page}` : ""),
    "Explore receitas com ingredientes, tempo de preparo e instruções passo a passo para cozinhar em casa.",
    `/receitas${params.size ? `?${params}` : ""}`,
    recipes[0]?.photos.select("wide"),
    recipes[0]?.data.imageAlt,
  );
  if (q || (categoria && !categories.includes(categoria)))
    metadata.robots = { index: false, follow: true };
  return metadata;
}
export default async function RecipesPage({ searchParams }: Props) {
  const { q = "", categoria = "", pagina = "1" } = await searchParams;
  const recipes = await getRecipes();
  return (
    <RecipeCatalog
      recipes={recipes}
      query={q}
      category={categoria}
      page={Number.parseInt(pagina, 10) || 1}
    />
  );
}
