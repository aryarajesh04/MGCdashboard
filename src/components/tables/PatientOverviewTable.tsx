import { Link } from 'react-router-dom';
import type { DerivedPatientStatus } from '../../domain/types';
import {
  formatMinutes,
  formatMl,
  formatPercent,
  targetLabel,
} from '../../utils/formatters';
import { StatusBadge } from '../badges/StatusBadge';
import {
  deviceLabel,
  deviceTone,
  monitoringLabel,
  monitoringTone,
} from '../badges/statusMaps';
import styles from './PatientOverviewTable.module.css';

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

type Props = {
  patients: DerivedPatientStatus[];
  sortKey: SortKey;
  sortLabel: string;
  onSortChange: (key: SortKey) => void;
};

const headings: { key: SortKey; label: string }[] = [
  { key: 'room', label: 'Room' },
  { key: 'name', label: 'Patient' },
  { key: 'consumed', label: 'Consumed today' },
  { key: 'target', label: 'Target / limit' },
  { key: 'progress', label: 'Progress' },
  { key: 'lastIntake', label: 'Since last intake' },
  { key: 'cup', label: 'Cup remaining' },
  { key: 'monitoring', label: 'Monitoring status' },
  { key: 'device', label: 'Device status' },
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
        <p>Sorted by {sortLabel}. Click a column to re-rank.</p>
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
                  <Link
                    to={`/patients/${patient.patient.patientId}`}
                    className={styles.patientLink}
                  >
                    {patient.patient.name}
                  </Link>
                </td>
                <td>{formatMl(patient.consumedTodayMl)}</td>
                <td>
                  <div className={styles.stack}>
                    <span>{formatMl(patient.dailyTargetOrLimitMl)}</span>
                    <span className={styles.muted}>
                      {targetLabel(patient.patient.monitoringType)}
                    </span>
                  </div>
                </td>
                <td>{formatPercent(patient.progressPercent)}</td>
                <td>{formatMinutes(patient.timeSinceLastIntakeMinutes)}</td>
                <td>{formatMl(patient.currentCupMl)}</td>
                <td>
                  <StatusBadge
                    label={monitoringLabel(patient.monitoringStatus)}
                    tone={monitoringTone(patient.monitoringStatus)}
                  />
                </td>
                <td>
                  <StatusBadge
                    label={deviceLabel(patient.deviceStatus)}
                    tone={deviceTone(patient.deviceStatus)}
                  />
                </td>
                <td>
                  <span className={styles.actionText}>{patient.recommendedAction}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
