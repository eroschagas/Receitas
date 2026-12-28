import type { ReactNode } from "react";
import styles from "./Badge.module.scss";

export const Badge = ({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: "neutral" | "olive" | "accent";
  className?: string;
}) => (
  <span
    className={[styles.badge, styles[`badge--${tone}`], className]
      .filter(Boolean)
      .join(" ")}
  >
    {children}
  </span>
);
