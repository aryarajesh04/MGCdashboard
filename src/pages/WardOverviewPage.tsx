import { useMemo, useState } from 'react';
import { PatientOverviewTable } from '../components/tables/PatientOverviewTable';
import { MetricCard } from '../components/cards/MetricCard';
import { useDashboardData } from '../hooks/useDashboardData';
import { formatMl } from '../utils/formatters';
import styles from './WardOverviewPage.module.css';

type SortKey =
  | 'room'
  | 'name'
  | 'consumed'
  | 'target'
  | 'progress'
  | 'lastIntake'
  | 'cup'
  | 'monitoring'
  | 'device';

const sortLabels: Record<SortKey, string> = {
  room: 'room number',
  name: 'patient name',
  consumed: 'highest intake',
  target: 'target / limit',
  progress: 'lowest progress',
  lastIntake: 'longest time since intake',
  cup: 'lowest cup remaining',
  monitoring: 'monitoring status',
  device: 'device status',
};

const monitoringRank: Record<string, number> = {
  'device-issue': 4,
  attention: 3,
  'approaching-limit': 2,
  'low-intake': 1,
  'on-track': 0,
};

const deviceRank: Record<string, number> = {
  offline: 4,
  unassigned: 4,
  'low-battery': 3,
  'weak-signal': 2,
  connected: 0,
};

export function WardOverviewPage() {
  const { derivedPatients, metrics } = useDashboardData();
  const [sortKey, setSortKey] = useState<SortKey>('monitoring');

  const sortedPatients = useMemo(() => {
    const copy = [...derivedPatients];
    copy.sort((left, right) => {
      switch (sortKey) {
        case 'room':
          return left.patient.roomNumber.localeCompare(right.patient.roomNumber);
        case 'name':
          return left.patient.name.localeCompare(right.patient.name);
        case 'consumed':
          return right.consumedTodayMl - left.consumedTodayMl;
        case 'target':
          return right.dailyTargetOrLimitMl - left.dailyTargetOrLimitMl;
        case 'progress':
          return left.progressPercent - right.progressPercent;
        case 'lastIntake':
          return (
            (right.timeSinceLastIntakeMinutes ?? -1) -
            (left.timeSinceLastIntakeMinutes ?? -1)
          );
        case 'cup':
          return left.currentCupMl - right.currentCupMl;
        case 'device':
          return deviceRank[right.deviceStatus] - deviceRank[left.deviceStatus];
        case 'monitoring':
        default:
          return (
            monitoringRank[right.monitoringStatus] -
            monitoringRank[left.monitoringStatus]
          );
      }
    });
    return copy;
  }, [derivedPatients, sortKey]);

  return (
    <div className={styles.page}>
      <section className={styles.metrics}>
        <MetricCard
          label="Total intake captured today"
          value={formatMl(metrics.totalIntakeMl)}
          supportingText="Sum of estimated intake events across the ward."
        />
        <MetricCard
          label="Patients requiring attention"
          value={String(metrics.attentionCount)}
          supportingText="Low intake, fluid-limit risk, uncertain events, or device issues."
        />
        <MetricCard
          label="Uncertain events awaiting review"
          value={String(metrics.uncertainCount)}
          supportingText="Small, unstable, or inconsistent weight changes."
        />
        <MetricCard
          label="Devices offline or low battery"
          value={String(metrics.deviceIssueCount)}
          supportingText="BLE offline or battery at or below 20%."
        />
      </section>

      <p className={styles.note}>
        Decision support only. Does not diagnose dehydration or replace output
        measurement, daily weight, labs, or clinical assessment.
      </p>

      <PatientOverviewTable
        patients={sortedPatients}
        sortKey={sortKey}
        sortLabel={sortLabels[sortKey]}
        onSortChange={setSortKey}
      />
    </div>
  );
}
