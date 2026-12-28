import type { RecipeData } from "@/domain/recipe";
import styles from "./RecipeMethod.module.scss";
import { SectionHeading } from "./ui/SectionHeading";
export const RecipeMethod = ({ steps }: Pick<RecipeData, "steps">) => (
  <section className={styles.method} id="modo-de-preparo" tabIndex={-1}>
    <SectionHeading eyebrow="INSTRUÇÕES" title="Modo de preparo" />
    <ol>
      {steps.map((step, index) => (
        <li key={index} id={`passo-${index + 1}`}>
          <span className={styles.method__number}>
            {String(index + 1).padStart(2, "0")}
          </span>
          <div>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </div>
        </li>
      ))}
    </ol>
  </section>
);
