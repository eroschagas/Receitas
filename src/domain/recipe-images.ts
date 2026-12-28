import { z } from "zod";

export const httpsUrlSchema = z
  .url({ protocol: /^https$/ })
  .regex(/^https:\/\//);
export const photoFormats = {
  square: { numerator: 1, denominator: 1, width: 1200, height: 1200 },
  standard: { numerator: 4, denominator: 3, width: 1200, height: 900 },
  wide: { numerator: 16, denominator: 9, width: 1600, height: 900 },
} as const;
export type PhotoFormat = keyof typeof photoFormats;

const photoSchema = (format: PhotoFormat) =>
  z
    .object({
      url: httpsUrlSchema,
      width: z
        .number()
        .int()
        .positive()
        .describe("Largura real do arquivo em pixels; não estimar."),
      height: z
        .number()
        .int()
        .positive()
        .describe("Altura real do arquivo em pixels; não estimar."),
    })
    .superRefine((photo, context) => {
      const ratio = photoFormats[format];
      if (photo.width * ratio.denominator !== photo.height * ratio.numerator) {
        context.addIssue({
          code: "custom",
          path: ["width"],
          message: `A foto ${format} deve ter proporção ${ratio.numerator}:${ratio.denominator}.`,
        });
      }
      if (photo.width * photo.height < 50000) {
        context.addIssue({
          code: "custom",
          path: ["width"],
          message:
            "A imagem deve ter ao menos 50.000 pixels (largura × altura).",
        });
      }
    });

export const recipeImagesSchema = z
  .object({
    square: photoSchema("square"),
    standard: photoSchema("standard"),
    wide: photoSchema("wide"),
  })
  .refine(
    (images) =>
      new Set(Object.values(images).map((image) => image.url)).size === 3,
    "Informe uma URL diferente para cada recorte real da foto.",
  );

export type RecipeImages = z.infer<typeof recipeImagesSchema>;
export interface RecipePhoto {
  url: string;
  width?: number;
  height?: number;
}

export class RecipePhotos {
  constructor(
    private readonly legacyUrl: string | undefined,
    private readonly variants: RecipeImages | undefined,
  ) {
    if (!legacyUrl && !variants)
      throw new Error("A receita precisa de uma foto do prato pronto.");
  }

  get hasVariants() {
    return !!this.variants;
  }

  select(format: PhotoFormat): RecipePhoto {
    return this.variants?.[format] ?? { url: this.legacyUrl! };
  }

  get all(): RecipePhoto[] {
    return this.variants
      ? Object.values(this.variants)
      : [{ url: this.legacyUrl! }];
  }
}
