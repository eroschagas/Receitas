import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./FilterChip.module.scss";

export const FilterChip = ({
  href,
  active = false,
  children,
}: {
  href: string;
  active?: boolean;
  children: ReactNode;
}) => (
  <Link
    href={href}
    aria-current={active ? "page" : undefined}
    className={[styles.chip, active ? styles["chip--active"] : ""]
      .filter(Boolean)
      .join(" ")}
  >
    {children}
  </Link>
);
