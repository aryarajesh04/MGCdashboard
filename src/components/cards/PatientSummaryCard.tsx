import type { DerivedPatientStatus } from '../../domain/types';
import { formatMl, formatPercent, formatRiskList } from '../../utils/formatters';
import { formatDateTime } from '../../utils/time';
import { StatusBadge } from '../badges/StatusBadge';
import styles from './PatientSummaryCard.module.css';

type Props = {
  patient: DerivedPatientStatus;
};

export function PatientSummaryCard({ patient }: Props) {
  return (
    <section className={styles.card}>
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>Patient summary</p>
          <h2>{patient.patient.name}</h2>
          <p className={styles.meta}>
            Room {patient.patient.roomNumber} • {patient.patient.age} y/o • Goal{' '}
            {formatMl(patient.patient.fluidGoalMlPerDay)}
          </p>
        </div>
        <div className={styles.badges}>
          <StatusBadge
            label={`Refill ${patient.refillPriority.level}`}
            tone={patient.refillPriority.level}
          />
          <StatusBadge
            label={`Concern ${patient.hydrationConcern.level}`}
            tone={patient.hydrationConcern.level}
          />
          <StatusBadge label={patient.alertStatus} tone={patient.alertStatus} />
          {patient.fluidCaution ? (
            <StatusBadge label="Fluid restriction" tone="caution" />
          ) : null}
        </div>
      </div>

      <div className={styles.grid}>
        <div>
          <span>Current cup</span>
          <strong>{formatMl(patient.currentCupMl)}</strong>
          <p>{formatPercent(patient.currentCupPercent)} remaining</p>
        </div>
        <div>
          <span>Consumed today</span>
          <strong>{formatMl(patient.consumedTodayMl)}</strong>
          <p>{formatPercent(patient.intakeProgressPercent)} of expected-by-now target</p>
        </div>
        <div>
          <span>Last refill</span>
          <strong>{patient.lastRefillTime ? formatDateTime(patient.lastRefillTime) : 'No refill logged'}</strong>
          <p>{patient.recommendedAction}</p>
        </div>
      </div>

      <div className={styles.riskRow}>
        <div>
          <span>Medication risk flags</span>
          <p>{formatRiskList(patient.patient.medicationsRiskFlags)}</p>
        </div>
        <div>
          <span>Delirium vulnerability flags</span>
          <p>{formatRiskList(patient.patient.deliriumVulnerabilityFlags)}</p>
        </div>
      </div>
    </section>
  );
}
