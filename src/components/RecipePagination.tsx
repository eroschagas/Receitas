import Link from "next/link";
import { PaginationRange } from "@/domain/PaginationRange";
import { Icon } from "./ui/Icon";
import styles from "./RecipePagination.module.scss";

export const RecipePagination = ({
  page,
  totalPages,
  category,
  query,
  totalItems,
  pageSize,
}: {
  page: number;
  totalPages: number;
  category: string;
  query: string;
  totalItems: number;
  pageSize: number;
}) => {
  if (!totalItems) return null;
  const href = (target: number) => {
    const params = new URLSearchParams();
    if (category) params.set("categoria", category);
    if (query) params.set("q", query);
    if (target > 1) params.set("pagina", String(target));
    return "/receitas" + (params.size ? "?" + params : "") + "#receitas";
  };
  const first = (page - 1) * pageSize + 1;
  const last = Math.min(page * pageSize, totalItems);
  return (
    <div className={styles.pagination}>
      <p className={styles.pagination__summary}>
        Exibindo {first}–{last} de {totalItems}{" "}
        {totalItems === 1 ? "receita" : "receitas"}
      </p>
      <nav
        className={styles.pagination__controls}
        aria-label="Paginação de receitas"
      >
        {page > 1 ? (
          <Link
            className={styles.pagination__direction}
            href={href(page - 1)}
            rel="prev"
            aria-label="Página anterior"
          >
            <Icon name="arrowLeft" size={16} />
            <span className={styles.pagination__directionLabel}>Anterior</span>
          </Link>
        ) : (
          <span
            className={styles.pagination__direction}
            role="link"
            aria-disabled="true"
            aria-label="Página anterior"
          >
            <Icon name="arrowLeft" size={16} />
            <span className={styles.pagination__directionLabel}>Anterior</span>
          </span>
        )}
        <ul className={styles.pagination__pages}>
          {new PaginationRange(page, totalPages).items.map((item) => (
            <li key={item.key}>
              {item.page === null ? (
                <span
                  className={styles.pagination__ellipsis}
                  aria-hidden="true"
                >
                  …
                </span>
              ) : item.page === page ? (
                <span
                  className={[
                    styles.pagination__page,
                    styles["pagination__page--active"],
                  ].join(" ")}
                  aria-current="page"
                  aria-label={"Página " + item.page}
                >
                  {item.page}
                </span>
              ) : (
                <Link
                  className={styles.pagination__page}
                  href={href(item.page)}
                  aria-label={"Ir para página " + item.page}
                >
                  {item.page}
                </Link>
              )}
            </li>
          ))}
        </ul>
        {page < totalPages ? (
          <Link
            className={styles.pagination__direction}
            href={href(page + 1)}
            rel="next"
            aria-label="Próxima página"
          >
            <span className={styles.pagination__directionLabel}>Próxima</span>
            <Icon name="arrowRight" size={16} />
          </Link>
        ) : (
          <span
            className={styles.pagination__direction}
            role="link"
            aria-disabled="true"
            aria-label="Próxima página"
          >
            <span className={styles.pagination__directionLabel}>Próxima</span>
            <Icon name="arrowRight" size={16} />
          </span>
        )}
      </nav>
    </div>
  );
};
