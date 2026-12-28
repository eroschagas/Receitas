import type { RecipePhoto as Photo } from "@/domain/recipe-images";

interface RecipePhotoProps {
  photo: Photo;
  alt: string;
  width: number;
  height: number;
  priority?: boolean;
}

export const RecipePhoto = ({
  photo,
  alt,
  width,
  height,
  priority = false,
}: RecipePhotoProps) => (
  <img
    src={photo.url}
    alt={alt}
    width={photo.width ?? width}
    height={photo.height ?? height}
    loading={priority ? "eager" : "lazy"}
    fetchPriority={priority ? "high" : "auto"}
    decoding="async"
  />
);
