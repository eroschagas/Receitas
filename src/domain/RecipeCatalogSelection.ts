export class RecipeCatalogSelection<T extends { category: string }> {
  readonly filtered: T[];
  readonly page: number;
  readonly totalPages: number;

  constructor(
    items: T[],
    category: string,
    readonly pageSize: number,
    page = 1,
  ) {
    this.filtered = items.filter(
      (item) => !category || item.category === category,
    );
    this.totalPages = Math.max(1, Math.ceil(this.filtered.length / pageSize));
    this.page = Math.min(Math.max(1, Math.floor(page) || 1), this.totalPages);
  }

  get visible() {
    const offset = (this.page - 1) * this.pageSize;
    return this.filtered.slice(offset, offset + this.pageSize);
  }
}
