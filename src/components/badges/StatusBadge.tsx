import styles from './StatusBadge.module.css';

type Tone =
  | 'low'
  | 'moderate'
  | 'high'
  | 'urgent'
  | 'watch'
  | 'needs-review'
  | 'routine'
  | 'attention'
  | 'acknowledged'
  | 'suppressed'
  | 'monitoring-only'
  | 'caution';

type Props = {
  label: string;
  tone: Tone;
};

export function StatusBadge({ label, tone }: Props) {
  return <span className={`${styles.badge} ${styles[tone]}`}>{label}</span>;
}
