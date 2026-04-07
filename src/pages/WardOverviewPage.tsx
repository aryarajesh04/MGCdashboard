import { useMemo, useState } from 'react';
import { PatientOverviewTable } from '../components/tables/PatientOverviewTable';
import { MetricCard } from '../components/cards/MetricCard';
import { useDashboardData } from '../hooks/useDashboardData';
import { formatMl, formatPercent } from '../utils/formatters';
import styles from './WardOverviewPage.module.css';

type SortKey =
  | 'room'
  | 'name'
  | 'cup'
  | 'consumed'
  | 'progress'
  | 'lastDrink'
  | 'refill'
  | 'concern';

const sortLabels: Record<SortKey, string> = {
  room: 'room number',
  name: 'patient name',
  cup: 'lowest cup remaining',
  consumed: 'highest intake volume',
  progress: 'highest progress to expected intake',
  lastDrink: 'longest interval since last drink',
  refill: 'highest refill priority',
  concern: 'highest hydration concern',
};

export function WardOverviewPage() {
  const { derivedPatients } = useDashboardData();
  const [sortKey, setSortKey] = useState<SortKey>('refill');

  const sortedPatients = useMemo(() => {
    const copy = [...derivedPatients];

    copy.sort((left, right) => {
      switch (sortKey) {
        case 'room':
          return left.patient.roomNumber.localeCompare(right.patient.roomNumber);
        case 'name':
          return left.patient.name.localeCompare(right.patient.name);
        case 'cup':
          return left.currentCupMl - right.currentCupMl;
        case 'consumed':
          return right.consumedTodayMl - left.consumedTodayMl;
        case 'progress':
          return right.intakeProgressPercent - left.intakeProgressPercent;
        case 'lastDrink':
          return (
            (right.timeSinceLastDrinkMinutes ?? -1) -
            (left.timeSinceLastDrinkMinutes ?? -1)
          );
        case 'concern':
          return right.hydrationConcern.score - left.hydrationConcern.score;
        case 'refill':
        default:
          return right.refillPriority.score - left.refillPriority.score;
      }
    });

    return copy;
  }, [derivedPatients, sortKey]);

  const totalConsumed = derivedPatients.reduce(
    (total, patient) => total + patient.consumedTodayMl,
    0,
  );
  const urgentRefills = derivedPatients.filter(
    (patient) => patient.refillPriority.score >= 50 && !patient.monitoringOnly,
  ).length;
  const concernPatients = derivedPatients.filter(
    (patient) => patient.hydrationConcern.score >= 50 && !patient.monitoringOnly,
  ).length;
  const averageProgress =
    derivedPatients.reduce((sum, patient) => sum + patient.intakeProgressPercent, 0) /
    Math.max(derivedPatients.length, 1);

  return (
    <div className={styles.page}>
      <section className={styles.metrics}>
        <MetricCard
          label="Total intake captured"
          value={formatMl(totalConsumed)}
          supportingText="Cumulative drink volume across monitored patients for the current mock shift."
        />
        <MetricCard
          label="Refill now patients"
          value={String(urgentRefills)}
          supportingText="Patients with low cup volume or refill timing that merits immediate attention."
        />
        <MetricCard
          label="Needs review"
          value={String(concernPatients)}
          supportingText="Patients whose hydration concern score suggests nurse review or support."
        />
        <MetricCard
          label="Average progress"
          value={formatPercent(averageProgress)}
          supportingText="Progress compared against expected intake by the current time of day."
        />
      </section>

      <PatientOverviewTable
        patients={sortedPatients}
        sortKey={sortKey}
        sortLabel={sortLabels[sortKey]}
        onSortChange={setSortKey}
      />
    </div>
  );
}
