import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { IntakePoint } from '../../domain/types';
import { formatTimestamp } from '../../utils/time';
import styles from './ChartCard.module.css';

type Props = {
  timeline: IntakePoint[];
};

export function RefillHistoryChart({ timeline }: Props) {
  const refillEvents = timeline
    .filter((point) => point.eventType === 'refill')
    .map((point) => ({
      timestamp: point.timestamp,
      liquidMl: point.liquidMl,
    }));

  return (
    <section className={styles.card}>
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>Refill history</p>
          <h3>Logged refill points</h3>
        </div>
        <p>Shows bedside cup resets detected by the sensor or entered by staff.</p>
      </div>

      <div className={styles.chartFrame}>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={refillEvents}>
            <CartesianGrid stroke="rgba(146, 159, 171, 0.25)" vertical={false} />
            <XAxis
              dataKey="timestamp"
              tickFormatter={formatTimestamp}
              tick={{ fill: '#5d6a76', fontSize: 12 }}
            />
            <YAxis tick={{ fill: '#5d6a76', fontSize: 12 }} />
            <Tooltip
              labelFormatter={(value) => formatTimestamp(String(value))}
              formatter={(value) => [`${value} mL`, 'Refill level']}
            />
            <Bar dataKey="liquidMl" radius={[8, 8, 0, 0]} fill="#84abc1" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
