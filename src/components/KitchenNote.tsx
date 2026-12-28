import styles from "./KitchenNote.module.scss";
import { Icon } from "./ui/Icon";
export const KitchenNote = () => (
  <aside className={styles.note}>
    <span className={styles.note__icon} aria-hidden="true">
      <Icon name="book" size={40} />
    </span>
    <div>
      <p className="eyebrow">ANTES DE COMEÇAR</p>
      <h2>Confira as etapas e organize os ingredientes.</h2>
      <p>
        Separe e pese os ingredientes. Verifique o rendimento, os utensílios e
        os tempos de preparo, cozimento e descanso.
      </p>
    </div>
  </aside>
);
