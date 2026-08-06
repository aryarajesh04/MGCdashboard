import { Link } from 'react-router-dom';
import { useAppContext } from '../app/app-context';
import { StatusBadge } from '../components/badges/StatusBadge';
import { MetricCard } from '../components/cards/MetricCard';
import { useDashboardData } from '../hooks/useDashboardData';
import type { TaskGroup } from '../domain/types';
import { formatDateTime } from '../utils/time';
import styles from './TaskQueuePage.module.css';

const groupOrder: TaskGroup[] = [
  'Low intake',
  'Approaching fluid limit',
  'Low battery',
  'Review uncertain event',
  'Device issue',
];

function groupTone(group: TaskGroup) {
  switch (group) {
    case 'Device issue':
    case 'Low battery':
      return 'critical' as const;
    case 'Review uncertain event':
    case 'Approaching fluid limit':
      return 'attention' as const;
    default:
      return 'watch' as const;
  }
}

export function TaskQueuePage() {
  const { tasks } = useDashboardData();
  const { completeTask, acknowledgePatient } = useAppContext();

  const grouped = groupOrder.map((group) => ({
    group,
    items: tasks.filter((task) => task.group === group),
  }));

  return (
    <div className={styles.page}>
      <section className={styles.metrics}>
        <MetricCard
          label="Open tasks"
          value={String(tasks.length)}
          supportingText="Generated from intake, fluid-limit, event, and device rules."
        />
        <MetricCard
          label="Low intake"
          value={String(tasks.filter((t) => t.group === 'Low intake').length)}
        />
        <MetricCard
          label="Uncertain events"
          value={String(tasks.filter((t) => t.group === 'Review uncertain event').length)}
        />
        <MetricCard
          label="Device / battery"
          value={String(
            tasks.filter((t) => t.group === 'Device issue' || t.group === 'Low battery')
              .length,
          )}
        />
      </section>

      <section className={styles.queue}>
        <div className={styles.header}>
          <div>
            <p className={styles.eyebrow}>Task queue</p>
            <h2>Nurse attention queue</h2>
          </div>
          <p>Acknowledge or resolve after bedside follow-up.</p>
        </div>

        {grouped.map(({ group, items }) => (
          <div key={group} className={styles.group}>
            <div className={styles.groupHeader}>
              <h3>{group}</h3>
              <span>{items.length}</span>
            </div>

            {items.length === 0 ? (
              <div className={styles.emptyGroup}>No open tasks in this group.</div>
            ) : (
              items.map((task) => (
                <article key={task.id} className={styles.taskCard}>
                  <div className={styles.taskTop}>
                    <div>
                      <Link
                        to={`/patients/${task.patientId}`}
                        className={styles.patientLink}
                      >
                        {task.patientName}
                      </Link>
                      <p className={styles.meta}>
                        Room {task.roomNumber} · Raised {formatDateTime(task.timeRaised)}
                      </p>
                    </div>
                    <StatusBadge label={task.group} tone={groupTone(task.group)} />
                  </div>

                  <dl className={styles.details}>
                    <div>
                      <dt>Reason</dt>
                      <dd>{task.reason}</dd>
                    </div>
                    <div>
                      <dt>Relevant value</dt>
                      <dd>{task.relevantValue}</dd>
                    </div>
                    <div>
                      <dt>Suggested action</dt>
                      <dd>{task.suggestedAction}</dd>
                    </div>
                  </dl>

                  <div className={styles.actions}>
                    <button
                      type="button"
                      onClick={() => completeTask(task.patientId, task.id)}
                    >
                      Resolve
                    </button>
                    <button
                      type="button"
                      className={styles.secondaryButton}
                      onClick={() => acknowledgePatient(task.patientId)}
                    >
                      Acknowledge
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        ))}
      </section>
    </div>
  );
}
