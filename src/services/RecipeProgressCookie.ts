import { RecipeProgress } from "../domain/RecipeProgress";

export class RecipeProgressCookie {
  constructor(
    private readonly recipeSlug: string,
    private readonly flavorId?: string,
  ) {}

  read(): string | undefined {
    try {
      const prefix = `${RecipeProgress.cookieName(this.recipeSlug, this.flavorId)}=`;
      return document.cookie
        .split(";")
        .map((cookie) => cookie.trim())
        .find((cookie) => cookie.startsWith(prefix))
        ?.slice(prefix.length);
    } catch {
      return undefined;
    }
  }

  save(progress: RecipeProgress) {
    const maxAge = progress.isEmpty ? 0 : 60 * 60 * 24 * 90;
    try {
      document.cookie = `${RecipeProgress.cookieName(this.recipeSlug, this.flavorId)}=${progress.serialize()}; Path=/receitas/${this.recipeSlug}; Max-Age=${maxAge}; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
    } catch {
      // Navegadores que bloqueiam cookies continuam permitindo usar a receita nesta sessão.
    }
  }
}
