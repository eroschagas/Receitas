import sharp from "sharp";
import { photoFormats, type PhotoFormat } from "../domain/recipe-images";

export interface PreparedRecipePhoto {
  format: PhotoFormat;
  width: number;
  height: number;
  content: Buffer;
}

// Executado apenas pelo utilitário editorial, nunca durante uma requisição do site.
export class RecipePhotoProcessor {
  async prepare(input: Buffer): Promise<PreparedRecipePhoto[]> {
    const original = sharp(input, { limitInputPixels: 40000000 });
    const metadata = await original.metadata();
    if (metadata.pages && metadata.pages > 1)
      throw new Error("Envie uma fotografia estática, não uma animação.");
    const oriented = await original
      .autoOrient()
      .toBuffer({ resolveWithObject: true });

    return Promise.all(
      (Object.keys(photoFormats) as PhotoFormat[]).map(async (format) => {
        const ratio = photoFormats[format];
        const unit = Math.floor(
          Math.min(
            oriented.info.width / ratio.numerator,
            oriented.info.height / ratio.denominator,
            ratio.width / ratio.numerator,
          ),
        );
        const width = unit * ratio.numerator;
        const height = unit * ratio.denominator;
        if (width * height < 50000)
          throw new Error(
            `A foto original é pequena demais para gerar o recorte ${format}. Envie uma foto em maior resolução.`,
          );

        const { data, info } = await sharp(oriented.data)
          .resize({
            width,
            height,
            fit: "cover",
            position: "centre",
            withoutEnlargement: true,
          })
          .webp({ quality: 85, effort: 4 })
          .toBuffer({ resolveWithObject: true });

        return {
          format,
          width: info.width,
          height: info.height,
          content: data,
        };
      }),
    );
  }
}
