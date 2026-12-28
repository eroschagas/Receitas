import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from "react";
import styles from "./Button.module.scss";

interface ButtonAppearance {
  variant?: "primary" | "secondary" | "ghost";
  size?: "compact" | "small" | "medium";
  shape?: "default" | "circle";
  iconOnly?: boolean;
  children: ReactNode;
}

const buttonClasses = (
  {
    variant = "primary",
    size = "medium",
    iconOnly = false,
    shape = "default",
  }: Omit<ButtonAppearance, "children">,
  className?: string,
) =>
  [
    styles.button,
    styles[`button--${variant}`],
    styles[`button--${size}`],
    iconOnly ? styles["button--icon-only"] : "",
    shape === "circle" ? styles["button--circle"] : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

export const Button = ({
  variant,
  size,
  iconOnly,
  shape,
  className,
  type = "button",
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & ButtonAppearance) => (
  <button
    {...props}
    type={type}
    className={buttonClasses({ variant, size, iconOnly, shape }, className)}
  >
    {children}
  </button>
);

export const ButtonLink = ({
  variant,
  size,
  iconOnly,
  shape,
  className,
  children,
  ...props
}: ComponentProps<typeof Link> & ButtonAppearance) => (
  <Link
    {...props}
    className={buttonClasses({ variant, size, iconOnly, shape }, className)}
  >
    {children}
  </Link>
);
