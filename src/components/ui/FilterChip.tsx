import type { ButtonHTMLAttributes } from "react";
import styles from "./FilterChip.module.scss";

export const FilterChip = ({
  active = false,
  children,
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean }) => (
  <button
    {...props}
    type="button"
    aria-pressed={active}
    className={[styles.chip, active ? styles["chip--active"] : "", className]
      .filter(Boolean)
      .join(" ")}
  >
    {children}
  </button>
);
