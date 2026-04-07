import {
  Area,
  AreaChart,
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

export function IntakeTimelineChart({ timeline }: Props) {
  return (
    <section className={styles.card}>
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>Intake timeline</p>
          <h3>Consumed volume over the shift</h3>
        </div>
        <p>Cumulative intake rises only when a drink event is inferred.</p>
      </div>

      <div className={styles.chartFrame}>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={timeline}>
            <defs>
              <linearGradient id="timelineFill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="5%" stopColor="#4e8eae" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#4e8eae" stopOpacity={0.03} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(146, 159, 171, 0.25)" vertical={false} />
            <XAxis
              dataKey="timestamp"
              tickFormatter={formatTimestamp}
              tick={{ fill: '#5d6a76', fontSize: 12 }}
            />
            <YAxis tick={{ fill: '#5d6a76', fontSize: 12 }} />
            <Tooltip
              labelFormatter={(value) => formatTimestamp(String(value))}
              formatter={(value) => [`${value} mL`, 'Cumulative intake']}
            />
            <Area
              type="monotone"
              dataKey="cumulativeIntakeMl"
              stroke="#357491"
              strokeWidth={2.5}
              fill="url(#timelineFill)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
