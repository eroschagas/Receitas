import styles from "./KitchenNote.module.scss";
export const KitchenNote = () => (
  <aside className={styles.note}>
    <span className={styles.note__icon} aria-hidden="true">
      ✳
    </span>
    <div>
      <p className="eyebrow">MAIS QUE SEGUIR UMA RECEITA</p>
      <h2>Cozinhar também é um jeito de cuidar.</h2>
      <p>
        Separe os ingredientes, coloque sua música favorita e aproveite o
        caminho. A melhor parte é compartilhar.
      </p>
    </div>
    <span className={styles.note__signature}>
      feito com calma,
      <br />
      <em>servido com carinho.</em>
    </span>
  </aside>
);
