import type { RecipeData } from "@/domain/recipe";
import styles from "./RecipeMethod.module.scss";
export const RecipeMethod = ({
  steps,
  tips,
}: Pick<RecipeData, "steps" | "tips">) => (
  <section className={styles.method} id="modo-de-preparo">
    <p className="eyebrow">UM PASSO DE CADA VEZ</p>
    <h2>Modo de preparo</h2>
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
    {tips.length > 0 && (
      <aside className={styles.method__tips}>
        <h3>Um toque a mais ✳</h3>
        {tips.map((tip) => (
          <p key={tip}>{tip}</p>
        ))}
      </aside>
    )}
  </section>
);
