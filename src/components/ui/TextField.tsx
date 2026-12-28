import type { InputHTMLAttributes, ReactNode, Ref } from "react";
import styles from "./TextField.module.scss";

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  hideLabel?: boolean;
  leading?: ReactNode;
  trailing?: ReactNode;
  inputRef?: Ref<HTMLInputElement>;
  density?: "default" | "compact";
}

export const TextField = ({
  id,
  label,
  hideLabel = false,
  leading,
  trailing,
  inputRef,
  className,
  density = "default",
  ...props
}: TextFieldProps) => (
  <div
    className={[
      styles.field,
      density === "compact" ? styles["field--compact"] : "",
      className,
    ]
      .filter(Boolean)
      .join(" ")}
  >
    <label htmlFor={id} className={hideLabel ? "sr-only" : styles.field__label}>
      {label}
    </label>
    <div className={styles.field__control}>
      {leading && <span className={styles.field__leading}>{leading}</span>}
      <input
        {...props}
        id={id}
        ref={inputRef}
        className={styles.field__input}
      />
      {trailing && <div className={styles.field__trailing}>{trailing}</div>}
    </div>
  </div>
);
