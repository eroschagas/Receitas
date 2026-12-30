import { RecipeFlavorSelection } from "../domain/RecipeFlavorSelection";

export class RecipeFlavorCookie {
  constructor(private readonly recipeSlug: string) {}

  read(): string | undefined {
    try {
      const prefix = `${RecipeFlavorSelection.cookieName(this.recipeSlug)}=`;
      return document.cookie
        .split(";")
        .map((cookie) => cookie.trim())
        .find((cookie) => cookie.startsWith(prefix))
        ?.slice(prefix.length);
    } catch {
      return undefined;
    }
  }

  save(selection: RecipeFlavorSelection) {
    const maxAge = selection.flavor ? 60 * 60 * 24 * 90 : 0;
    try {
      document.cookie = `${RecipeFlavorSelection.cookieName(this.recipeSlug)}=${selection.serialize()}; Path=/receitas/${this.recipeSlug}; Max-Age=${maxAge}; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
    } catch {
      // A seleção continua disponível nesta sessão quando cookies são bloqueados.
    }
  }
}
