export interface PaginationItem {
  key: string;
  page: number | null;
}

export class PaginationRange {
  constructor(
    readonly page: number,
    readonly totalPages: number,
  ) {}

  get items(): PaginationItem[] {
    const pages = new Set([
      1,
      this.totalPages,
      this.page - 1,
      this.page,
      this.page + 1,
    ]);
    if (this.page <= 3) [2, 3, 4, 5].forEach((page) => pages.add(page));
    if (this.page >= this.totalPages - 2)
      [1, 2, 3, 4].forEach((offset) => pages.add(this.totalPages - offset));
    const sorted = [...pages]
      .filter((page) => page >= 1 && page <= this.totalPages)
      .sort((a, b) => a - b);
    return sorted.flatMap((page, index) => {
      const previous = sorted[index - 1];
      const item = { key: `page-${page}`, page };
      if (index === 0 || page - previous === 1) return [item];
      if (page - previous === 2)
        return [{ key: `page-${previous + 1}`, page: previous + 1 }, item];
      return [{ key: `gap-${previous}-${page}`, page: null }, item];
    });
  }
}
