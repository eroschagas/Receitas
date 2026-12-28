import { ExpansionPanel } from "./ui/ExpansionPanel";
import styles from "./RecipeTips.module.scss";

export const RecipeTips = ({ tips }: { tips: string[] }) => {
  if (!tips.length) return null;
  return (
    <ExpansionPanel title="Dicas de preparo">
      <div className={styles.tips}>
        {tips.map((tip) => (
          <p key={tip}>{tip}</p>
        ))}
      </div>
    </ExpansionPanel>
  );
};
