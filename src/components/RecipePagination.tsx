import Link from "next/link";
import styles from "./RecipePagination.module.scss";

export const RecipePagination = ({
  page,
  totalPages,
  category,
  query,
}: {
  page: number;
  totalPages: number;
  category: string;
  query: string;
}) => {
  if (totalPages <= 1) return null;
  const href = (target: number) => {
    const params = new URLSearchParams();
    if (category) params.set("categoria", category);
    if (query) params.set("q", query);
    if (target > 1) params.set("pagina", String(target));
    return `/receitas${params.size ? `?${params}` : ""}#receitas`;
  };
  return (
    <nav className={styles.pagination} aria-label="Paginação de receitas">
      {page > 1 && (
        <Link href={href(page - 1)} rel="prev">
          Anterior
        </Link>
      )}
      <span aria-current="page">
        Página {page} de {totalPages}
      </span>
      {page < totalPages && (
        <Link href={href(page + 1)} rel="next">
          Próxima
        </Link>
      )}
    </nav>
  );
};
