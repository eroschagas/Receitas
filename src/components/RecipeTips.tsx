import { ExpansionPanel } from "./ui/ExpansionPanel";
import styles from "./RecipeTips.module.scss";

export const RecipeTips = ({
  tips,
  expanded,
  onExpandedChange,
}: {
  tips: string[];
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
}) => {
  if (!tips.length) return null;
  return (
    <ExpansionPanel
      title="Dicas de preparo"
      expanded={expanded}
      onExpandedChange={onExpandedChange}
    >
      <div className={styles.tips}>
        {tips.map((tip) => (
          <p key={tip}>{tip}</p>
        ))}
      </div>
    </ExpansionPanel>
  );
};
