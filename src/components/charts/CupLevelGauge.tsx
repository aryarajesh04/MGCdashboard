import styles from './CupLevelGauge.module.css';

type Props = {
  percent: number;
  label: string;
};

export function CupLevelGauge({ percent, label }: Props) {
  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>Cup remaining</p>
          <h3>{label}</h3>
        </div>
        <strong>{Math.round(percent)}%</strong>
      </div>

      <div className={styles.gauge}>
        <div className={styles.fill} style={{ height: `${percent}%` }} />
      </div>
      <p className={styles.caption}>
        Estimated from the latest stable cup weight sample. Refills are detected
        automatically from weight increases.
      </p>
    </div>
  );
}
