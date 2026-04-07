import { Link } from 'react-router-dom';
import { useAppContext } from '../app/app-context';
import { StatusBadge } from '../components/badges/StatusBadge';
import { MetricCard } from '../components/cards/MetricCard';
import { useDashboardData } from '../hooks/useDashboardData';
import styles from './TaskQueuePage.module.css';

const groupOrder = ['Refill now', 'Review patient', 'Encourage oral fluids'] as const;

export function TaskQueuePage() {
  const { tasks } = useDashboardData();
  const {
    completeTask,
    acknowledgePatient,
    markEncouraged,
    markRefilled,
    nurseState,
  } =
    useAppContext();

  const visibleTasks = tasks.filter((task) => {
    const patientAction = nurseState.patients[task.patientId];
    return !patientAction?.completedTaskIds.includes(task.id);
  });

  const completedCount = tasks.length - visibleTasks.length;

  const grouped = groupOrder.map((group) => ({
    group,
    items: visibleTasks.filter((task) => task.group === group),
  }));

  return (
    <div className={styles.page}>
      <section className={styles.metrics}>
        <MetricCard
          label="Open tasks"
          value={String(visibleTasks.length)}
          supportingText="Tasks are generated from separate refill and hydration concern rules."
        />
        <MetricCard
          label="Refill tasks"
          value={String(visibleTasks.filter((task) => task.group === 'Refill now').length)}
          supportingText="Cup low or refill timing suggests immediate bedside support."
        />
        <MetricCard
          label="Review tasks"
          value={String(visibleTasks.filter((task) => task.group === 'Review patient').length)}
          supportingText="Use these prompts to review hydration support needs and care plan context."
        />
        <MetricCard
          label="Completed this session"
          value={String(completedCount)}
          supportingText="Suppressed items are removed from the queue until the suppression window ends."
        />
      </section>

      <section className={styles.queue}>
        <div className={styles.header}>
          <div>
            <p className={styles.eyebrow}>Task queue</p>
            <h2>Nurse attention queue</h2>
          </div>
          <p>Highest-priority actions are listed first within each workflow group.</p>
        </div>

        {grouped.map(({ group, items }) => (
          <div key={group} className={styles.group}>
            <div className={styles.groupHeader}>
              <h3>{group}</h3>
              <span>{items.length}</span>
            </div>

            {items.length === 0 ? (
              <div className={styles.emptyGroup}>No current tasks in this group.</div>
            ) : (
              items.map((task) => (
                <article key={task.id} className={styles.taskCard}>
                  <div className={styles.taskTop}>
                    <div>
                      <Link to={`/patients/${task.patientId}`} className={styles.patientLink}>
                        {task.patientName}
                      </Link>
                      <p className={styles.meta}>
                        Room {task.roomNumber} • Priority {task.priorityScore}
                      </p>
                    </div>
                    <div className={styles.badges}>
                      <StatusBadge label={task.group} tone={task.group === 'Refill now' ? 'urgent' : task.group === 'Review patient' ? 'needs-review' : 'watch'} />
                      <StatusBadge label={task.alertStatus} tone={task.alertStatus} />
                    </div>
                  </div>

                  <p className={styles.label}>{task.label}</p>
                  <p className={styles.rationale}>{task.rationale}</p>
                  <p className={styles.recommended}>{task.recommendedAction}</p>

                  <div className={styles.actions}>
                    <button
                      type="button"
                      onClick={() => {
                        completeTask(task.patientId, task.id);
                        acknowledgePatient(task.patientId);
                        if (task.group === 'Refill now') {
                          markRefilled(task.patientId);
                        } else if (task.group === 'Encourage oral fluids') {
                          markEncouraged(task.patientId);
                        }
                      }}
                    >
                      Complete action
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
