import { getRecipes } from "@/lib/recipes";
import { RecipeSearchService } from "@/services/RecipeSearchService";

export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (query.length > 150)
    return Response.json(
      { error: "A busca deve ter até 150 caracteres." },
      { status: 400, headers },
    );
  if (query.length < 2)
    return Response.json({ suggestions: [], total: 0 }, { headers });
  try {
    const result = new RecipeSearchService(await getRecipes()).search(query);
    return Response.json(result, { headers });
  } catch {
    return Response.json(
      { error: "Não foi possível carregar as sugestões." },
      { status: 503, headers },
    );
  }
}
