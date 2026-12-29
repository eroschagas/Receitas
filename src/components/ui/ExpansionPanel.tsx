"use client";

import { useId, useState, type ReactNode } from "react";
import { Icon } from "./Icon";
import styles from "./ExpansionPanel.module.scss";

export const ExpansionPanel = ({
  title,
  children,
  defaultExpanded = true,
  expanded: controlledExpanded,
  onExpandedChange,
}: {
  title: string;
  children: ReactNode;
  defaultExpanded?: boolean;
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
}) => {
  const id = useId();
  const [internalExpanded, setInternalExpanded] = useState(defaultExpanded);
  const expanded = controlledExpanded ?? internalExpanded;

  return (
    <section
      className={[styles.panel, expanded ? styles["panel--expanded"] : ""]
        .filter(Boolean)
        .join(" ")}
    >
      <h2 className={styles.panel__heading}>
        <button
          id={`${id}-trigger`}
          className={styles.panel__trigger}
          type="button"
          aria-expanded={expanded}
          aria-controls={`${id}-content`}
          onClick={() => {
            if (controlledExpanded === undefined)
              setInternalExpanded(!expanded);
            onExpandedChange?.(!expanded);
          }}
        >
          {title}
          <span className={styles.panel__icon}>
            <Icon name="caretDown" size={20} />
          </span>
        </button>
      </h2>
      <div
        id={`${id}-content`}
        className={styles.panel__body}
        role="region"
        aria-labelledby={`${id}-trigger`}
        aria-hidden={!expanded}
        inert={!expanded}
      >
        <div className={styles.panel__clip}>
          <div className={styles.panel__content}>{children}</div>
        </div>
      </div>
    </section>
  );
};
