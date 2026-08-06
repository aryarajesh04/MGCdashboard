import { Link, useParams } from 'react-router-dom';
import { MetricCard } from '../components/cards/MetricCard';
import { PatientSummaryCard } from '../components/cards/PatientSummaryCard';
import { CupLevelGauge } from '../components/charts/CupLevelGauge';
import { IntakeTimelineChart } from '../components/charts/IntakeTimelineChart';
import { RefillHistoryChart } from '../components/charts/RefillHistoryChart';
import { EventHistoryPanel } from '../components/events/EventHistoryPanel';
import { useDashboardData } from '../hooks/useDashboardData';
import { formatMinutes, formatMl, formatPercent } from '../utils/formatters';
import { formatDateTime } from '../utils/time';
import styles from './PatientDetailPage.module.css';

export function PatientDetailPage() {
  const { patientId } = useParams();
  const { getPatientStatus } = useDashboardData();
  const patient = patientId ? getPatientStatus(patientId) : undefined;

  if (!patient) {
    return (
      <section className={styles.emptyState}>
        <h2>Patient not found</h2>
        <p>This patient is not in the current ward dataset.</p>
        <Link to="/">Return to ward overview</Link>
      </section>
    );
  }

  return (
    <div className={styles.page}>
      <Link to="/" className={styles.backLink}>
        ← Ward overview
      </Link>

      <PatientSummaryCard patient={patient} />

      <section className={styles.metrics}>
        <MetricCard
          label="Time since last recorded intake"
          value={formatMinutes(patient.timeSinceLastIntakeMinutes)}
          supportingText="Based on estimated intake events only."
        />
        <MetricCard
          label="Progress to target / limit"
          value={formatPercent(patient.progressPercent)}
          supportingText={
            patient.patient.monitoringType === 'fluid-restriction'
              ? 'Percent of clinician-set fluid limit consumed today.'
              : 'Progress versus expected intake by current time of day.'
          }
        />
        <MetricCard
          label="Last refill / replacement"
          value={
            patient.lastRefillTime ? formatDateTime(patient.lastRefillTime) : 'None logged'
          }
          supportingText="Detected from stable weight increases."
        />
        <MetricCard
          label="Open uncertain events"
          value={String(patient.openUncertainCount)}
          supportingText="Staff can confirm, reclassify, or ignore below."
        />
      </section>

      <section className={styles.primaryGrid}>
        <CupLevelGauge
          percent={patient.currentCupPercent}
          label={formatMl(patient.currentCupMl)}
        />
        <div className={styles.chartStack}>
          <IntakeTimelineChart timeline={patient.timeline} />
          <RefillHistoryChart refillEvents={patient.refillEvents} />
        </div>
      </section>

      <EventHistoryPanel
        patientId={patient.patient.patientId}
        intakeEvents={patient.intakeEvents}
        refillEvents={patient.refillEvents}
        uncertainEvents={patient.uncertainEvents}
        allEvents={patient.events}
      />
    </div>
  );
}
