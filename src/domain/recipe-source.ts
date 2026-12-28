export interface RecipeSource {
  load(): Promise<unknown[]>;
}
