import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ClassifiedEvent } from '../../domain/types';
import { formatTimestamp } from '../../utils/time';
import styles from './ChartCard.module.css';

type Props = {
  refillEvents: ClassifiedEvent[];
};

export function RefillHistoryChart({ refillEvents }: Props) {
  const data = refillEvents.map((event) => ({
    timestamp: event.timestamp,
    addedMl: Math.abs(event.deltaMl),
  }));

  return (
    <section className={styles.card}>
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>Refill history</p>
          <h3>Container refill / replacement</h3>
        </div>
        <p>Detected from stable cup weight increases.</p>
      </div>

      <div className={styles.chartFrame}>
        {data.length === 0 ? (
          <p className={styles.empty}>No refill events recorded today.</p>
        ) : (
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={data}>
              <CartesianGrid stroke="rgba(146, 159, 171, 0.22)" vertical={false} />
              <XAxis
                dataKey="timestamp"
                tickFormatter={formatTimestamp}
                tick={{ fill: '#5d6a76', fontSize: 11 }}
              />
              <YAxis tick={{ fill: '#5d6a76', fontSize: 11 }} />
              <Tooltip
                labelFormatter={(value) => formatTimestamp(String(value))}
                formatter={(value) => [`${value} ml`, 'Added volume']}
              />
              <Bar dataKey="addedMl" fill="#5f8394" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
}
