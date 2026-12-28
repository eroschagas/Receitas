import {
  recipeCategories,
  type RecipeCategory,
} from "@/domain/recipe-categories";
import { FilterChip } from "./ui/FilterChip";
import { Icon, type IconName } from "./ui/Icon";
import styles from "./RecipeCategoryFilter.module.scss";

const categoryIcons: Record<RecipeCategory, IconName> = {
  "Almoço e jantar": "meal",
  Doces: "cake",
  Lanches: "sandwich",
  Bebidas: "drinks",
  Preparo: "preparation",
};

export const RecipeCategoryFilter = ({
  category,
  onChange,
}: {
  category: string;
  onChange: (category: string) => void;
}) => (
  <div
    className={styles.filter}
    role="group"
    aria-label="Categorias de receitas"
  >
    {["", ...recipeCategories].map((item) => (
      <FilterChip
        key={item}
        active={category === item}
        onClick={() => onChange(item)}
        aria-controls="recipeCatalogResults"
      >
        {item || "Todas as receitas"}
        <Icon
          name={item ? categoryIcons[item as RecipeCategory] : "grid"}
          size={16}
        />
      </FilterChip>
    ))}
  </div>
);
