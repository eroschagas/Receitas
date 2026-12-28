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
      label="Buscar receitas"
      type="search"
      name="q"
      placeholder="Nome ou ingrediente"
      defaultValue={query}
      maxLength={150}
      leading={<Icon name="search" />}
      trailing={
        <Button type="submit" size="small">
          Buscar <Icon name="arrowRight" size={18} weight="bold" />
        </Button>
      }
    />
    {category && <input type="hidden" name="categoria" value={category} />}
  </form>
);
