export interface RecipeSuggestion {
  slug: string;
  title: string;
  href: string;
  category: string;
  totalMinutes: number;
  imageUrl: string;
  imageAlt: string;
}

export interface RecipeSearchResult {
  suggestions: RecipeSuggestion[];
  total: number;
}
