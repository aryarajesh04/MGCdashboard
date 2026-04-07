import { Link } from 'react-router-dom';
import type { DerivedPatientStatus } from '../../domain/types';
import { formatMinutes, formatMl, formatPercent } from '../../utils/formatters';
import { StatusBadge } from '../badges/StatusBadge';
import styles from './PatientOverviewTable.module.css';

type SortKey =
  | 'room'
  | 'name'
  | 'cup'
  | 'consumed'
  | 'progress'
  | 'lastDrink'
  | 'refill'
  | 'concern';

type Props = {
  patients: DerivedPatientStatus[];
  sortKey: SortKey;
  sortLabel: string;
  onSortChange: (key: SortKey) => void;
};

const headings: { key: SortKey; label: string }[] = [
  { key: 'room', label: 'Room' },
  { key: 'name', label: 'Patient' },
  { key: 'cup', label: 'Cup remaining' },
  { key: 'consumed', label: 'Consumed today' },
  { key: 'progress', label: 'Progress to goal' },
  { key: 'lastDrink', label: 'Time since last drink' },
  { key: 'refill', label: 'Refill priority' },
  { key: 'concern', label: 'Hydration concern' },
];

export function PatientOverviewTable({
  patients,
  sortKey,
  sortLabel,
  onSortChange,
}: Props) {
  return (
    <section className={styles.wrapper}>
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>Ward dashboard</p>
          <h2>Monitored patients</h2>
        </div>
        <p>Sorted by {sortLabel}. Click a column heading to change the ranking.</p>
      </div>

      <div className={styles.tableScroll}>
        <table className={styles.table}>
          <thead>
            <tr>
              {headings.map((heading) => (
                <th key={heading.key}>
                  <button type="button" onClick={() => onSortChange(heading.key)}>
                    {heading.label}
                    {sortKey === heading.key ? ' ↓' : ''}
                  </button>
                </th>
              ))}
              <th>Recommended action</th>
            </tr>
          </thead>
          <tbody>
            {patients.map((patient) => (
              <tr key={patient.patient.patientId}>
                <td>{patient.patient.roomNumber}</td>
                <td>
                  <Link to={`/patients/${patient.patient.patientId}`} className={styles.patientLink}>
                    {patient.patient.name}
                  </Link>
                </td>
                <td>{formatMl(patient.currentCupMl)}</td>
                <td>{formatMl(patient.consumedTodayMl)}</td>
                <td>{formatPercent(patient.intakeProgressPercent)}</td>
                <td>{formatMinutes(patient.timeSinceLastDrinkMinutes)}</td>
                <td>
                  <StatusBadge
                    label={`${patient.refillPriority.level} • ${patient.refillPriority.score}`}
                    tone={patient.refillPriority.level}
                  />
                </td>
                <td>
                  <StatusBadge
                    label={`${patient.hydrationConcern.level} • ${patient.hydrationConcern.score}`}
                    tone={patient.hydrationConcern.level}
                  />
                </td>
                <td>
                  <div className={styles.actionCell}>
                    <span>{patient.recommendedAction}</span>
                    {patient.fluidCaution ? (
                      <StatusBadge label="Restriction" tone="caution" />
                    ) : null}
                    {patient.monitoringOnly ? (
                      <StatusBadge label="NPO" tone="monitoring-only" />
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
