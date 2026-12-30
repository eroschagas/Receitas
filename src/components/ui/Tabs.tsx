"use client";

import type { KeyboardEvent } from "react";
import styles from "./Tabs.module.scss";

export interface TabOption {
  id: string;
  name: string;
}

export const Tabs = ({
  id,
  label,
  options,
  value,
  panelId,
  onChange,
}: {
  id: string;
  label: string;
  options: readonly TabOption[];
  value: string;
  panelId: string;
  onChange: (value: string) => void;
}) => {
  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    const nextIndex = {
      ArrowRight: (index + 1) % options.length,
      ArrowLeft: (index - 1 + options.length) % options.length,
      Home: 0,
      End: options.length - 1,
    }[event.key];
    if (nextIndex === undefined) return;
    event.preventDefault();
    onChange(options[nextIndex].id);
    event.currentTarget.parentElement
      ?.querySelectorAll<HTMLButtonElement>('[role="tab"]')
      [nextIndex]?.focus();
  };

  return (
    <div className={styles.tabs} role="tablist" aria-label={label}>
      {options.map((option, index) => (
        <button
          key={option.id}
          id={`${id}-${option.id}`}
          className={[
            styles.tabs__tab,
            value === option.id ? styles["tabs__tab--active"] : "",
          ]
            .filter(Boolean)
            .join(" ")}
          type="button"
          role="tab"
          aria-controls={panelId}
          aria-selected={value === option.id}
          tabIndex={value === option.id ? 0 : -1}
          onClick={() => onChange(option.id)}
          onKeyDown={(event) => handleKeyDown(event, index)}
        >
          {option.name}
        </button>
      ))}
    </div>
  );
};
