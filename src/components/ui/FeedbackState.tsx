import type { ReactNode } from "react";
import styles from "./FeedbackState.module.scss";

export const FeedbackState = ({
  title,
  description,
  eyebrow,
  children,
}: {
  title: string;
  description: string;
  eyebrow?: string;
  children: ReactNode;
}) => (
  <section className={styles.feedback}>
    {eyebrow && <p className="eyebrow">{eyebrow}</p>}
    <h1>{title}</h1>
    <p>{description}</p>
    <div className={styles.feedback__actions}>{children}</div>
  </section>
);
