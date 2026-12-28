import { Button } from "./ui/Button";
import { Icon } from "./ui/Icon";
import { TextField } from "./ui/TextField";

export const RecipeSearchForm = ({
  query,
  category,
}: {
  query: string;
  category: string;
}) => (
  <form action="/receitas" role="search" aria-label="Buscar no catálogo">
    <TextField
      id="recipeSearch"
      label="Busque sua próxima receita"
      type="search"
      name="q"
      placeholder="Uma receita, um ingrediente, uma vontade…"
      defaultValue={query}
      maxLength={150}
      leading={<Icon name="search" />}
      trailing={
        <Button type="submit" size="small">
          Buscar <Icon name="arrowRight" size={16} />
        </Button>
      }
    />
    {category && <input type="hidden" name="categoria" value={category} />}
  </form>
);
