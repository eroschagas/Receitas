import Link from "next/link";
import type { ReactNode } from "react";
import type { RecipePhoto as Photo } from "@/domain/recipe-images";
import { RecipePhoto } from "./RecipePhoto";
import styles from "./RecipeImageLink.module.scss";

interface RecipeImageLinkProps {
  href: string;
  photo: Photo;
  alt: string;
  width: number;
  height: number;
  priority?: boolean;
  className?: string;
  children?: ReactNode;
}

export const RecipeImageLink = ({
  href,
  photo,
  alt,
  width,
  height,
  priority,
  className,
  children,
}: RecipeImageLinkProps) => (
  <Link
    href={href}
    className={[styles.media, className].filter(Boolean).join(" ")}
  >
    <RecipePhoto
      photo={photo}
      alt={alt}
      width={width}
      height={height}
      priority={priority}
    />
    {children && <div className={styles.media__content}>{children}</div>}
  </Link>
);
