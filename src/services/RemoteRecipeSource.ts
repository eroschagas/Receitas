import type { RecipeSource } from "../domain/recipe-source";

type RecipeManifest = { version: 1; recipes: string[] };
type Fetcher = typeof fetch;

export class RemoteRecipeSource implements RecipeSource {
  private readonly url: URL;

  constructor(
    url: string,
    private readonly fetcher: Fetcher = fetch,
  ) {
    this.url = new URL(url);
    if (
      this.url.protocol !== "https:" ||
      this.url.hostname !== "raw.githubusercontent.com" ||
      this.url.username ||
      this.url.password ||
      this.url.port
    ) {
      throw new Error(
        "RECIPES_JSON_URL deve ser uma URL HTTPS de raw.githubusercontent.com.",
      );
    }
  }

  async load(): Promise<unknown[]> {
    const data = await this.read(this.url);
    // Preserve o suporte ao formato original de arquivo único.
    if (Array.isArray(data)) return data;

    const manifest = this.parseManifest(data);
    const urls = manifest.recipes.map((file) => this.resolveRecipeUrl(file));
    return Promise.all(urls.map((url) => this.read(url)));
  }

  private parseManifest(data: unknown): RecipeManifest {
    if (
      !data ||
      typeof data !== "object" ||
      !("version" in data) ||
      data.version !== 1 ||
      !("recipes" in data) ||
      !Array.isArray(data.recipes) ||
      !data.recipes.every((file) => typeof file === "string")
    ) {
      throw new Error(
        "O JSON remoto deve ser um array de receitas ou um índice com version: 1 e recipes: string[].",
      );
    }
    if (new Set(data.recipes).size !== data.recipes.length) {
      throw new Error(
        "O índice remoto contém caminhos de receitas duplicados.",
      );
    }
    return { version: 1, recipes: data.recipes };
  }

  private resolveRecipeUrl(file: string): URL {
    // Caminhos relativos simples mantêm todas as leituras na pasta do índice.
    if (!/^(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.json$/.test(file)) {
      throw new Error(`Caminho inválido no índice de receitas: ${file}`);
    }
    const url = new URL(file, this.url);
    const directory = new URL(".", this.url);
    if (
      url.origin !== directory.origin ||
      !url.pathname.startsWith(directory.pathname)
    ) {
      throw new Error(
        "As receitas devem estar na mesma pasta do índice ou em subpastas.",
      );
    }
    if (url.href === this.url.href)
      throw new Error("O índice não pode referenciar a si mesmo.");
    return url;
  }

  private async read(url: URL): Promise<unknown> {
    const response = await this.fetcher(url.toString(), {
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) {
      throw new Error(
        `Não foi possível ler ${url.pathname}: HTTP ${response.status}`,
      );
    }
    return response.json();
  }
}
