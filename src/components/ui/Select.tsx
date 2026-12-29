import type { SelectHTMLAttributes } from "react";
import { Icon } from "./Icon";
import styles from "./Select.module.scss";

export const Select = ({
  id,
  label,
  children,
  className,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { id: string; label: string }) => (
  <div className={styles.field}>
    <label htmlFor={id} className={styles.field__label}>
      {label}
    </label>
    <div className={styles.field__control}>
      <select
        {...props}
        id={id}
        className={[styles.field__select, className].filter(Boolean).join(" ")}
      >
        {children}
      </select>
      <span className={styles.field__chevron} aria-hidden="true">
        <Icon name="caretDown" size={20} />
      </span>
    </div>
  </div>
);
