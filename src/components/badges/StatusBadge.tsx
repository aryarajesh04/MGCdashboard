import styles from './StatusBadge.module.css';

export type BadgeTone =
  | 'ok'
  | 'watch'
  | 'attention'
  | 'critical'
  | 'neutral'
  | 'info';

type Props = {
  label: string;
  tone?: BadgeTone;
};

export function StatusBadge({ label, tone = 'neutral' }: Props) {
  return <span className={`${styles.badge} ${styles[tone]}`}>{label}</span>;
}
