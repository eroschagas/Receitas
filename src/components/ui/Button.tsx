import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from "react";
import styles from "./Button.module.scss";

interface ButtonAppearance {
  variant?: "primary" | "secondary" | "ghost";
  size?: "small" | "medium";
  iconOnly?: boolean;
  children: ReactNode;
}

const buttonClasses = (
  {
    variant = "primary",
    size = "medium",
    iconOnly = false,
  }: Omit<ButtonAppearance, "children">,
  className?: string,
) =>
  [
    styles.button,
    styles[`button--${variant}`],
    styles[`button--${size}`],
    iconOnly ? styles["button--icon-only"] : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

export const Button = ({
  variant,
  size,
  iconOnly,
  className,
  type = "button",
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & ButtonAppearance) => (
  <button
    {...props}
    type={type}
    className={buttonClasses({ variant, size, iconOnly }, className)}
  >
    {children}
  </button>
);

export const ButtonLink = ({
  variant,
  size,
  iconOnly,
  className,
  children,
  ...props
}: ComponentProps<typeof Link> & ButtonAppearance) => (
  <Link
    {...props}
    className={buttonClasses({ variant, size, iconOnly }, className)}
  >
    {children}
  </Link>
);
