import type { ReactNode } from "react";
import styles from "./SectionHeading.module.scss";

export const SectionHeading = ({
  eyebrow,
  title,
  level = 2,
  aside,
}: {
  eyebrow?: string;
  title: string;
  level?: 1 | 2;
  aside?: ReactNode;
}) => {
  const Heading = level === 1 ? "h1" : "h2";
  return (
    <div className={styles.heading}>
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <Heading className={styles.heading__title}>{title}</Heading>
      </div>
      {aside && <div className={styles.heading__aside}>{aside}</div>}
    </div>
  );
};
