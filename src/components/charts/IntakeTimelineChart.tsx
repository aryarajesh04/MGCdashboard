import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { IntakeTimelinePoint } from '../../domain/types';
import { formatTimestamp } from '../../utils/time';
import styles from '../charts/ChartCard.module.css';

type Props = {
  timeline: IntakeTimelinePoint[];
};

export function IntakeTimelineChart({ timeline }: Props) {
  return (
    <section className={styles.card}>
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>Intake timeline</p>
          <h3>Estimated intake over the shift</h3>
        </div>
        <p>Cumulative volume rises only for estimated intake events.</p>
      </div>

      <div className={styles.chartFrame}>
        <ResponsiveContainer width="100%" height={240}>
          <AreaChart data={timeline}>
            <defs>
              <linearGradient id="timelineFill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="5%" stopColor="#3f738a" stopOpacity={0.28} />
                <stop offset="95%" stopColor="#3f738a" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(146, 159, 171, 0.22)" vertical={false} />
            <XAxis
              dataKey="timestamp"
              tickFormatter={formatTimestamp}
              tick={{ fill: '#5d6a76', fontSize: 11 }}
            />
            <YAxis tick={{ fill: '#5d6a76', fontSize: 11 }} />
            <Tooltip
              labelFormatter={(value) => formatTimestamp(String(value))}
              formatter={(value) => [`${value} ml`, 'Cumulative intake']}
            />
            <Area
              type="monotone"
              dataKey="cumulativeIntakeMl"
              stroke="#2f5f73"
              strokeWidth={2}
              fill="url(#timelineFill)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
