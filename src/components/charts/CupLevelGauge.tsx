import styles from './CupLevelGauge.module.css';

type Props = {
  percent: number;
  label: string;
  caution?: boolean;
};

export function CupLevelGauge({ percent, label, caution = false }: Props) {
  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>Bedside cup level</p>
          <h3>{label}</h3>
        </div>
        <strong>{Math.round(percent)}%</strong>
      </div>

      <div className={`${styles.gauge} ${caution ? styles.caution : ''}`}>
        <div className={styles.fill} style={{ height: `${percent}%` }} />
      </div>
      <p className={styles.caption}>
        Estimated from cup weight sensor snapshots. Lower levels increase refill
        priority, but do not by themselves indicate low intake.
      </p>
    </div>
  );
}
