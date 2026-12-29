import type { Recipe } from "@/domain/recipe";
import styles from "./RecipeDetails.module.scss";

const formatDate = (date: string) =>
  new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));

export const RecipeDetails = ({ recipe }: { recipe: Recipe }) => {
  const { author, data } = recipe;
  if (
    !author &&
    !data.datePublished &&
    !data.dateModified &&
    !data.cuisine &&
    !data.source
  )
    return null;

  return (
    <div className={styles.details}>
      {author && (
        <p>
          Receita por{" "}
          {author.url ? <a href={author.url}>{author.name}</a> : author.name}
        </p>
      )}
      {data.datePublished && (
        <p>
          Publicada em{" "}
          <time dateTime={data.datePublished}>
            {formatDate(data.datePublished)}
          </time>
        </p>
      )}
      {data.dateModified && (
        <p>
          Atualizada em{" "}
          <time dateTime={data.dateModified}>
            {formatDate(data.dateModified)}
          </time>
        </p>
      )}
      {data.cuisine && <p>Culinária: {data.cuisine}</p>}
      {data.source && (
        <p>
          Fonte:{" "}
          <a href={data.source.url} target="_blank" rel="noopener noreferrer">
            {data.source.name}
          </a>
        </p>
      )}
    </div>
  );
};
