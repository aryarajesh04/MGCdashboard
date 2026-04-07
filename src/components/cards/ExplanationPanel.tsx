import type {
  HydrationConcernScoreBreakdown,
  RefillPriorityScoreBreakdown,
} from '../../domain/types';
import styles from './ExplanationPanel.module.css';

type Props = {
  refillPriority: RefillPriorityScoreBreakdown;
  hydrationConcern: HydrationConcernScoreBreakdown;
};

function ScoreList({
  title,
  items,
}: {
  title: string;
  items: RefillPriorityScoreBreakdown['components'];
}) {
  return (
    <div className={styles.listCard}>
      <h3>{title}</h3>
      <ul>
        {items.map((item) => (
          <li key={`${title}-${item.label}`}>
            <strong>{item.label}</strong>
            <span>{item.points > 0 ? `+${item.points}` : '0'} pts</span>
            <p>{item.detail}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ExplanationPanel({ refillPriority, hydrationConcern }: Props) {
  return (
    <section className={styles.panel}>
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>Transparent scoring</p>
          <h2>Why this patient is flagged</h2>
        </div>
        <p>
          Rules-based scores keep refill need and hydration concern distinct so
          staff can review the appropriate workflow.
        </p>
      </div>

      <div className={styles.grid}>
        <ScoreList title="Refill priority factors" items={refillPriority.components} />
        <ScoreList title="Hydration concern factors" items={hydrationConcern.components} />
      </div>
    </section>
  );
}
