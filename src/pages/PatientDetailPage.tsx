import { Link, useParams } from 'react-router-dom';
import { NurseActionBar } from '../components/actions/NurseActionBar';
import { ExplanationPanel } from '../components/cards/ExplanationPanel';
import { MetricCard } from '../components/cards/MetricCard';
import { PatientSummaryCard } from '../components/cards/PatientSummaryCard';
import { CupLevelGauge } from '../components/charts/CupLevelGauge';
import { IntakeTimelineChart } from '../components/charts/IntakeTimelineChart';
import { RefillHistoryChart } from '../components/charts/RefillHistoryChart';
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
        <p>This patient record is not present in the mock ward dataset.</p>
        <Link to="/">Return to ward overview</Link>
      </section>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.topRow}>
        <Link to="/" className={styles.backLink}>
          ← Back to ward overview
        </Link>
      </div>

      <PatientSummaryCard patient={patient} />

      <section className={styles.metrics}>
        <MetricCard
          label="Time since last drink"
          value={formatMinutes(patient.timeSinceLastDrinkMinutes)}
          supportingText="Longer intervals add to hydration concern but do not by themselves diagnose dehydration."
        />
        <MetricCard
          label="Expected intake by now"
          value={formatMl(patient.expectedIntakeByNowMl)}
          supportingText="Expected progress uses a fixed mock clinical day to keep the demo consistent."
        />
        <MetricCard
          label="Last refill"
          value={patient.lastRefillTime ? formatDateTime(patient.lastRefillTime) : 'Not logged'}
          supportingText="Manual refill actions entered in the UI also update the bedside cup state."
        />
        <MetricCard
          label="Cup remaining"
          value={formatPercent(patient.currentCupPercent)}
          supportingText={patient.recommendedAction}
        />
      </section>

      <section className={styles.primaryGrid}>
        <CupLevelGauge
          percent={patient.currentCupPercent}
          label={formatMl(patient.currentCupMl)}
          caution={patient.fluidCaution}
        />
        <div className={styles.sidebarStack}>
          <NurseActionBar patientId={patient.patient.patientId} />
          <section className={styles.riskCard}>
            <div>
              <p className={styles.eyebrow}>Risk factors</p>
              <h3>Factors contributing to hydration review</h3>
            </div>
            <ul>
              {patient.riskFactors.length === 0 ? (
                <li>No additional profile-based risk factors documented in this mock record.</li>
              ) : (
                patient.riskFactors.map((factor) => <li key={factor}>{factor}</li>)
              )}
            </ul>
            <p className={styles.riskNote}>
              Intake pattern, time since last drink, assistance needs, and documented
              profile flags are combined in the rules-based score.
            </p>
          </section>
        </div>
      </section>

      <section className={styles.chartGrid}>
        <IntakeTimelineChart timeline={patient.timeline} />
        <RefillHistoryChart timeline={patient.timeline} />
      </section>

      <ExplanationPanel
        refillPriority={patient.refillPriority}
        hydrationConcern={patient.hydrationConcern}
      />
    </div>
  );
}
