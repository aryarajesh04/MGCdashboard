import styles from './MetricCard.module.css';

type Props = {
  label: string;
  value: string;
  supportingText?: string;
};

export function MetricCard({ label, value, supportingText }: Props) {
  return (
    <div className={styles.card}>
      <span>{label}</span>
      <strong>{value}</strong>
      {supportingText ? <p>{supportingText}</p> : null}
    </div>
  );
}
